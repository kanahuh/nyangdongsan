const fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'../../../output/nyangdongsan'),folder=path.join(root,'네-아이의-하루')
fs.mkdirSync(folder,{recursive:true})
for(const [from,to] of [['motion.html','01-움직이는-한판.html'],['sheet.png','02-자세별-비교표.png'],['loop.gif','03-동작-미리보기.gif'],['naps.png','04-같이-자기.png'],['details.gif','05-그루밍-긁기-땅콩.gif'],['paws.png','06-뒤꿈치와-팥젤리.png'],['portraits.png','07-잼잼이와-쎄쎄.png'],['expressions.gif','08-잼잼이의-세수와-두-미소.gif'],['scratch.gif','09-잼잼이의-스크래쳐.gif']]){
 const file=path.join(root,'nyangdongsan-'+from),dest=path.join(folder,to)
 fs.copyFileSync(file,dest)
 assert(fs.readFileSync(file).equals(fs.readFileSync(dest)))
 console.log(to,fs.statSync(dest).size)
}
