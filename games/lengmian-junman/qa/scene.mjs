export async function enter(page,url){
  await page.goto(url)
  await page.waitForSelector('iframe',{timeout:8000})
  const level=page.frames()[1]
  await level.waitForFunction(()=>typeof assets!=='undefined',null,{polling:50,timeout:6000})
  await level.evaluate(()=>Promise.all(assets))
  return level
}
