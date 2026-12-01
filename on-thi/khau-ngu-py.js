/* Khẩu ngữ · phiên âm bằng từ điển (pinyin-pro), không dùng AI. Dùng: KNPY.line(text) → "wǒ xiǎng …" */
(function(root){
  var PY=root.pinyinPro||(typeof require==='function'?require('../trasua/lib/pinyin-pro.js'):null);
  var D={ '长满':'zhǎng mǎn','长高':'zhǎng gāo','长出':'zhǎng chū','长得':'zhǎng de','长胖':'zhǎng pàng','长大':'zhǎng dà','调高':'tiáo gāo','调低':'tiáo dī','背不动':'bēi bú dòng','背着':'bēi zhe','背起':'bēi qǐ','种了':'zhòng le','种树':'zhòng shù','种菜':'zhòng cài','还给':'huán gěi','还钱':'huán qián','还书':'huán shū','一点儿':'yì diǎn r','一会儿':'yí huì r','一块儿':'yí kuài r','玩儿':'wán r','哪儿':'nǎ r','这儿':'zhè r','那儿':'nà r','有点儿':'yǒu diǎn r','一下儿':'yí xià r','好好儿':'hǎo hāo r','慢慢儿':'màn mān r','没事儿':'méi shì r','和尚':'hé shang','石头':'shí tou','只会':'zhǐ huì','只剩':'zhǐ shèng','只好':'zhǐ hǎo','只有':'zhǐ yǒu','只是':'zhǐ shì','只能':'zhǐ néng','着急':'zháo jí','睡着':'shuì zháo','找着':'zhǎo zháo','看中文':'kàn zhōng wén','看中国':'kàn zhōng guó','人参加':'rén cān jiā','生长':'shēng zhǎng','有空':'yǒu kòng','没空':'méi kòng','倒水':'dào shuǐ','提供':'tí gōng','舍不得':'shě bu de','踏实':'tā shi','觉得':'jué de','记得':'jì de','晓得':'xiǎo de','了解':'liǎo jiě','为了':'wèi le','得到':'dé dào','得了':'dé le','教书':'jiāo shū','教汉语':'jiāo hàn yǔ','教中文':'jiāo zhōng wén','教我':'jiāo wǒ','教他':'jiāo tā','教她':'jiāo tā','教你':'jiāo nǐ','教孩子':'jiāo hái zi','一行人':'yì xíng rén','银行':'yín háng','行李':'xíng li','差不多':'chà bu duō','东西':'dōng xi','朋友':'péng you','衣服':'yī fu','休息':'xiū xi','漂亮':'piào liang','认识':'rèn shi','告诉':'gào su','知道':'zhī dao','打算':'dǎ suan','意思':'yì si','客气':'kè qi','舒服':'shū fu','麻烦':'má fan','明白':'míng bai','清楚':'qīng chu','喜欢':'xǐ huan','先生':'xiān sheng','学生':'xué sheng','时候':'shí hou','地方':'dì fang','事情':'shì qing','关系':'guān xi','名字':'míng zi','爸爸':'bà ba','妈妈':'mā ma','哥哥':'gē ge','姐姐':'jiě jie','弟弟':'dì di','妹妹':'mèi mei','孩子':'hái zi','儿子':'ér zi','女儿':'nǚ ér','头发':'tóu fa','暖和':'nuǎn huo','凉快':'liáng kuai','热闹':'rè nao','聪明':'cōng ming','奇怪':'qí guài','便宜':'pián yi','商量':'shāng liang','收拾':'shōu shi','照顾':'zhào gù','打扮':'dǎ ban','打扫':'dǎ sǎo' };
  var X={'一下子':'yí xià zi','箱子':'xiāng zi','懒觉':'lǎn jiào','睡觉':'shuì jiào','长大':'zhǎng dà','孩子':'hái zi','爱人':'ài ren','东西':'dōng xi','时候':'shí hou','有时候':'yǒu shí hou','打算':'dǎ suàn','麻烦':'má fan','明白':'míng bai','地上':'dì shang','路上':'lù shang','网上':'wǎng shang','墙上':'qiáng shang','晚上':'wǎn shang','早上':'zǎo shang','身上':'shēn shang','了解':'liǎo jiě','得走':'děi zǒu','得先':'děi xiān','还是':'hái shi','还有':'hái yǒu','还没':'hái méi','一个':'yí gè','哪个':'nǎ ge','这个':'zhè ge','那个':'nà ge','个':'gè','头发':'tóu fa','便宜':'pián yi','教训':'jiào xùn','教练':'jiào liàn','教室':'jiào shì','教育':'jiào yù','教授':'jiào shòu','教学':'jiào xué','长得':'zhǎng de','长胖':'zhǎng pàng','成长':'chéng zhǎng','长辈':'zhǎng bèi','校长':'xiào zhǎng','重新':'chóng xīn','重复':'chóng fù','重要':'zhòng yào','干净':'gān jìng','难干':'nán gān','好好儿':'hǎo hāo r','玩儿':'wán r','一点儿':'yì diǎn r','有点儿':'yǒu diǎn r','差点儿':'chà diǎn r','一会儿':'yí huì r','漂亮':'piào liang','舍不得':'shě bu de','来不及':'lái bu jí','对不起':'duì bu qǐ','了不起':'liǎo bu qǐ','看不懂':'kàn bu dǒng','听不懂':'tīng bu dǒng','穿不上':'chuān bu shàng','买不到':'mǎi bu dào','找不到':'zhǎo bu dào','分不清楚':'fēn bu qīng chu','行':'xíng'};
  if(PY){ try{ PY.customPinyin(Object.assign({},D,X)); }catch(e){} }
  var DE_NEXT='到意出分奖病罪知失益体当以逞手宠势票主天',DE_PRE='获取难心赢求所舍免自夺彼雅安',DEI_PRE='我你他她它们就也都少须还',DI_PRE='了在等局海两多一散的满土大天当各本外内此场基草田园陆山盆工目该某产境遍原落空耕荒雪平高低绿圣宝福胜营阵驻腹属领湿沼盐坡谷洼旱农墓',DI_NEXT='方区点图球铁下上面址带震位磁边毯板道里主形质狱块段域势标壳盘基契租价产铺砖窖心底层图';
  function fixPy(r){
    for(var i=0;i<r.length;i++){ var x=r[i],pv=r[i-1],nx=r[i+1]; if(!x.isZh||!pv||!pv.isZh) continue;
      if(x.origin==='得'&&x.pinyin==='dé'&&!(nx&&nx.isZh&&DE_NEXT.indexOf(nx.origin)>=0)&&DE_PRE.indexOf(pv.origin)<0&&!(pv.origin==='不'&&nx&&nx.origin==='不')) x.pinyin=DEI_PRE.indexOf(pv.origin)>=0&&nx&&nx.isZh?'děi':'de';
      else if(x.origin==='地'&&x.pinyin==='dì'&&nx&&nx.isZh&&(DI_PRE.indexOf(pv.origin)<0||/适当|恰当|相当|充分/.test((r[i-2]?r[i-2].origin:'')+pv.origin))&&DI_NEXT.indexOf(nx.origin)<0&&(r[i-2]&&r[i-2].isZh)) x.pinyin='de';
    }
    return r;
  }
  
  var PROPER=['汉语','中文','中国','越南','河内','南定','西湖','大叻','胡志明市','北京','上海','广州','岘港','海防','芽庄','下龙湾','双十一','春节','中秋节','圣诞节','国庆节','元旦'];
  function cap(r,t){ PROPER.forEach(function(w){ var i=-1; while((i=t.indexOf(w,i+1))>=0){ var x=r[i]; if(x&&x.pinyin) x.pinyin=x.pinyin.charAt(0).toUpperCase()+x.pinyin.slice(1); } }); return r; }
  function all(t){ try{ t=String(t); var r=fixPy(PY.pinyin(t,{type:'all'})); return r.length===t.length?cap(r,t):r; }catch(e){ return [].map.call(String(t),function(c){return{origin:c,pinyin:'',isZh:/[\u3400-\u9fff]/.test(c)}}); } }
  function line(t,nocap){
    var r=all(t), out='', prevZh=false;
    r.forEach(function(x){
      if(x.isZh){ var p=x.pinyin; if(p==='r'&&x.origin==='儿'&&prevZh) out+='r'; else out+=(out&&!/[\s“‘(（]$/.test(out)?' ':'')+p; prevZh=true; }
      else { var c=x.origin, m={'，':',','。':'.','！':'!','？':'?','；':';','：':':','、':',','“':' “','”':'”','…':'…','（':' (','）':')'}[c];
        if(m!=null) out+=m; else if(/[A-Za-z0-9]/.test(c)) out+=(prevZh?' ':'')+c; else if(/\s/.test(c)) out+=' '; prevZh=false; }
    });
    out=out.replace(/\s+/g,' ').replace(/ ([,.!?;:”)…])/g,'$1').trim();
    if(nocap) return out;
    return out.replace(/(^|[.!?]\s*“?|“)([a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ])/g,function(_,a,b){return a+b.toUpperCase();});
  }
  var api={all:all,line:line};
  if(typeof module==='object'&&module.exports) module.exports=api; else root.KNPY=api;
})(typeof window!=='undefined'?window:globalThis);
