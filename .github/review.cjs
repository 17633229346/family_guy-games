// Only existing assets, documentation and small presentation fixes qualify.
function small(files) {
  if (!files.length || files.length > 4) return false
  let lines = 0
  for (const f of files) {
    if (f.status !== 'modified') return false
    if (/^(README\.md|docs\/[\w-]+\.md)$/.test(f.filename)) continue
    const match = /^games\/(lengmian-junman|bite-five)\/(.+)$/.exec(f.filename)
    if (!match) return false
    const [, game, path] = match
    if (/^(README\.md|icon\.png|poster\.(png|jpg))$/.test(path)) continue
    if (game !== 'lengmian-junman') return false
    if (/^art\/((sky|road)\.png|sound\/game\.mp3)$/.test(path)) continue
    if (!/^src\/(hud|scene|sound)\.js$/.test(path) || !f.patch) return false
    lines += f.changes
  }
  return lines <= 20
}

// 17633229346 remains the reviewer when the repository moves to an organization.
const owner = 115882150
const codex = 199175422 // chatgpt-codex-connector[bot]
function decide({ sha, lowRisk, since, reviews, comments, reactions }) {
  const current = reviews.filter(r => r.commit_id === sha)
  const verdict = current.filter(r => r.user.id === owner && ['APPROVED','CHANGES_REQUESTED'].includes(r.state)).at(-1)
  if (verdict?.state === 'CHANGES_REQUESTED') return 'changes'
  if (verdict?.state === 'APPROVED' || comments.some(c =>
    c.user.id === owner && c.body.trim() === '/approve ' + sha && c.created_at === c.updated_at)) return 'owner'
  if (!lowRisk) return 'manual'
  if (current.some(r => r.state === 'CHANGES_REQUESTED' || r.user.id === codex && r.state === 'COMMENTED')) return 'changes'
  // A previous push's thumbs-up must not approve a new revision.
  if (comments.some(c => c.user.id === codex && c.created_at >= since &&
    /codex review:\s*didn['’]t find any major issues/i.test(c.body.replaceAll('*','')) &&
    c.body.includes(sha.slice(0,10)))) return 'codex'
  if (reactions.some(r => r.user.id === codex && r.content === '+1' && r.created_at >= since)) return 'codex'
  return 'waiting'
}

async function run({ github, context, core }) {
  const repo = context.repo
  const { workflow_run: event, issue, repository } = context.payload
  const { pulls, actions, repos, issues, reactions } = github.rest
  if (event && !['pull_request','pull_request_review'].includes(event.event)) return
  const number = issue?.number || event.pull_requests[0]?.number
  if (!number) {
    core.info('No linked PR. The project lead can run /approve with the full head SHA on a fork PR.')
    return
  }
  const args = { ...repo, pull_number: number, per_page: 100 }
  const thread = { ...repo, issue_number: number, per_page: 100 }
  const getPR = async () => (await pulls.get({ ...repo, pull_number: number })).data
  const pr = await getPR()
  const sha = pr.head.sha
  if (pr.base.ref !== 'main' || pr.state !== 'open' || pr.draft || event && event.head_sha !== sha) return

  const { data } = await actions.listWorkflowRuns({
    ...repo, workflow_id: 'game.yml', event: 'pull_request', head_sha: sha, per_page: 30
  })
  const ci = data.workflow_runs.find(r => r.head_repository?.id === pr.head.repo?.id &&
    r.head_branch === pr.head.ref && r.created_at >= pr.created_at)
  if (!ci || ci.conclusion !== 'success') return
  const files = await github.paginate(pulls.listFiles, args)
  const lowRisk = pr.head.repo?.id === repository.id && files.length === pr.changed_files && small(files)
  const status = (state, description) => repos.createCommitStatus({
    ...repo, sha, state, description, context: 'Review gate', target_url: pr.html_url
  })
  const marker = '<!-- review-gate:' + sha + ' -->'
  const listComments = () => github.paginate(issues.listComments, thread)
  let comments = await listComments()
  if (!comments.some(c => c.user.login === 'github-actions[bot]' && c.body.includes(marker))) {
    const rule = lowRisk ? '小改动，等待 Codex 通过。' : '需要项目负责人审核。'
    const request = pr.head.repo?.id === repository.id ? '@codex review\n\n' : ''
    await issues.createComment({ ...repo, issue_number: number, body: request + marker + '\n' + rule +
      '构建、游戏测试和 Toy 预检已通过。\n\n负责人可批准当前提交或单独回复以下命令，确认后自动合入。\n\n`/approve ' + sha + '`' })
  }
  for (let attempt = 0; ; attempt++) {
    const result = decide({
      sha, lowRisk, since: ci.created_at, comments,
      reviews: await github.paginate(pulls.listReviews, args),
      reactions: lowRisk ? await github.paginate(reactions.listForIssue, thread) : []
    })
    if (result === 'changes') return status('failure', '有审查意见，请修改后重新提交或由负责人复核')
    if (result === 'manual') return status('pending', '等待项目负责人批准当前提交')
    if (result !== 'waiting') {
      const latest = await getPR()
      if (latest.head.sha !== sha || latest.base.ref !== 'main' || latest.draft || latest.state !== 'open') return
      await status('success', result === 'owner' ? '项目负责人已确认' : 'Codex 已通过小改动')
      const merged = await pulls.merge({ ...repo, pull_number: number, sha, merge_method: 'squash' })
      if (!merged.data.merged) core.setFailed(merged.data.message)
      return
    }
    if (!attempt) await status('pending', '等待 Codex 或项目负责人批准')
    if (attempt === 12) return
    await new Promise(resolve => setTimeout(resolve, 15000))
    comments = await listComments()
  }
}

module.exports = { small, decide, run }
