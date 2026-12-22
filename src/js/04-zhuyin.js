/* ---------- zhuyin for characters with more than one reading ---------- */
// The zhuyin font shows one reading per character: its most common one. That is wrong in many everyday words (睡覺, 音樂, 便宜, 長大, 車子…),
// and a child learning to read would learn them wrong. The font carries the other readings too: a character followed by a variation selector
// (U+E01E1 for its 2nd reading, U+E01E2 for its 3rd, …) shows that reading. zyFix() adds the selector where the neighbouring characters say
// which word it is. The selectors are invisible and take no room; in any other font they simply do nothing.
// Each rule: [which reading, characters that may come BEFORE, characters that may come AFTER, characters before that cancel it, characters after that cancel it].
// A rule fires when the character before OR after is in its list (and neither cancelling list matches). '*' means "always".
const ZY_RULES={
  '覺':[[1,'睡午懶一個好大','']],                                              // 睡覺 ㄐㄧㄠˋ
  '長':[[1,'成校里班隊船站店院村家','大高出得滿輩']],                              // 長大、店長 ㄓㄤˇ
  '樂':[[1,'音配奏聲','器團隊曲譜']],                                           // 音樂 ㄩㄝˋ
  '著':[[3,'睡不猜','急涼火迷'],[1,'','名']],                                    // 睡著、著急 ㄓㄠˊ
  '重':[[1,'','新來複播設畫做開整疊玩考寫排算試回建現逢組啟選']],                    // 重新 ㄔㄨㄥˊ
  '便':[[1,'','宜']],                                                         // 便宜 ㄆㄧㄢˊ
  '行':[[1,'銀','']],                                                         // 銀行 ㄏㄤˊ
  '種':[[1,'','花樹下在了好菜植滿完到著','一這那各哪幾每兩三四五六七八九十多某同此何品物','']],   // 種花 ㄓㄨㄥˋ (一種花 stays ㄓㄨㄥˇ)
  '為':[[1,'因','了什甚何你我他她牠','成以認作稱變行化視','']],                      // 因為、為了 ㄨㄟˋ
  '教':[[1,'','你我他她牠會的給書過了大小']],                                     // 教你 ㄐㄧㄠ
  '假':[[1,'放暑寒請休度','日期']],                                             // 放假 ㄐㄧㄚˋ
  '轉':[[1,'旋打','圈動盤']],                                                  // 轉圈 ㄓㄨㄢˋ
  '相':[[1,'互','信同處遇反當對見撞比關連親愛']],                                  // 互相 ㄒㄧㄤ
  '倒':[[1,'跌推摔撞翻絆滑昏打弄碰吹壓','下地塌']],                                // 跌倒 ㄉㄠˇ
  '彈':[[1,'*','*','子炸飛導砲','珠藥殼弓頭']],                                   // 彈回來 ㄊㄢˊ
  '興':[[1,'高掃盡即助','趣致']],                                               // 高興 ㄒㄧㄥˋ
  '應':[[1,'答回反適響','付聲徵']],                                             // 答應 ㄧㄥˋ
  '處':[[1,'到好壞處四遠近深住用各某別暗長短票務一','']],                           // 到處 ㄔㄨˋ
  '背':[[1,'','包著起書']],                                                    // 背包 ㄅㄟ
  '和':[[1,'*','*','溫柔暖總隨平共緩附飽調講說','平好氣諧解尚善睦藹']],              // 我和你 ㄏㄢˋ
  '好':[[1,'','奇']],                                                         // 好奇 ㄏㄠˋ
  '空':[[1,'','白位著格地檔出閒隙'],[1,'有沒抽','','','罐瓶氣中拍的心手無調間軍']],   // 空白、有空 ㄎㄨㄥˋ
  '數':[[1,'在倒來數','一到數完著錢','次人分點個件票歲倍總多少半全奇偶參算變係指級基負正整小','']],   // 數到十 ㄕㄨˇ
  '中':[[1,'正抽打猜射命擊投套選','獎暑','','間央心午文學']],                       // 套中、中獎 ㄓㄨㄥˋ
  '答':[[1,'','應']],                                                         // 答應 ㄉㄚ
  '的':[[2,'目','']],                                                         // 目的 ㄉㄧˋ
  '子':[[1,'車橘梯鴿房格箱椅肚瓶攤沙位褲屋孩帽袋日爪樣鞋陣網鏡旗輪杯棚繩牌爐盒巷下罐梅葉桶拍鍋蓋亭桌兒凳盤籃筷兔猴獅蟲句影架簾扇裙襪被墊棍刀叉勺釘鉤夾刷梳櫃桃李梨鼻脖嗓腦個鬍領袖扣帶板本冊簿單條框圈罩塞缸盆碟壺管鏈柱窗棒竿竹林園池粽餃包丸胖瘦傻騙孫例骰果','']],   // 車子 ˙ㄗ
  '頭':[[1,'碼木石裡外骨舌饅罐枕指斧念甜苦拳','']],                               // 木頭 ˙ㄊㄡ
  '西':[[1,'東','']],'謝':[[1,'謝','']],'爸':[[1,'爸','']],'媽':[[1,'媽','']],     // 東西、謝謝、爸爸、媽媽：後面那個字輕聲
  '繫':[[1,'*','*','聯維關','']],                                               // 繫安全帶 ㄐㄧˋ
  '煞':[[1,'','車']],'暈':[[1,'','車船機']],                                     // 煞車 ㄕㄚ、暈車 ㄩㄣˋ
  '待':[[1,'','會在著了太多久','等期招接對款善看優交','']],                         // 待會兒、待在家 ㄉㄞ
  '會':[[2,'等待','兒']],                                                      // 一會兒 ㄏㄨㄟˇ
  '漂':[[1,'*','*','','亮白']],                                                // 漂在水上 ㄆㄧㄠ (漂亮 stays ㄆㄧㄠˋ)
  '娃':[[1,'娃','']],'思':[[2,'意','']],                                        // 娃娃、意思：後面那個字輕聲
  '字':[[1,'名','']],'匙':[[1,'鑰','']],'巴':[[1,'尾嘴下','']],'係':[[1,'關','']]   // 名字、鑰匙、尾巴、關係
};
const ZY_ADV=['開心','小心','高興','慢慢','好好','乖乖','靜靜','輕輕','偷偷','悄悄','認真','用力','努力','安靜','不停','興奮','得意','害羞','生氣','難過','熱情','緊張','仔細','溫柔','大聲','小聲'];
const ZY_OBTAIN='你我他她牠們會能以就才也都還沒想要將已曾於了可並而且但又再先後來去是有為被讓使叫請給和跟與或及';   // 得到 after one of these (or at the start) is "to get": ㄉㄜˊ
const zyCache=new Map(),ZY_CJK=/[\u3400-\u9fff]/;
function zyPick(s,i){const c=s[i],p=i>0?s[i-1]:'',n=i+1<s.length?s[i+1]:'',R=ZY_RULES[c];
  if(R)for(const r of R){if((r[3]&&p&&r[3].includes(p))||(r[4]&&n&&r[4].includes(n)))continue;if(r[1]==='*'||(p&&r[1].includes(p))||(n&&r[2].includes(n)))return r[0];}
  if(c==='得'){if(!ZY_CJK.test(p))return 0;                                                       // 覺得、跑得快 ˙ㄉㄜ ; 得到 ㄉㄜˊ
    if('到分意獎出知名勝罪'.includes(n)&&ZY_OBTAIN.includes(p))return 0;if('獲取贏值難不心只博'.includes(p))return 0;return 1;}
  if(c==='還'){const stay='是有沒在不要會能可差剩很太更想敢算'.includes(n);                           // 還你、去還 ㄏㄨㄢˊ ; 還有、還好 ㄏㄞˊ
    if('你我給他她回傘錢書車'.includes(n))return 1;if(n==='了'&&s[i+2]!=='解')return 1;if('去再'.includes(p)&&!'有是沒'.includes(n))return 1;if('歸要來沒先'.includes(p)&&!stay&&n!=='好')return 1;return 0;}
  if(c==='了'){if(n==='解'||(n==='不'&&s[i+2]==='起'))return 1;if(p==='不'&&i>1&&ZY_CJK.test(s[i-2]))return 1;if(p==='得'&&i>1&&s[i-2]==='不')return 1;return 0;}   // 受不了、了解 ㄌㄧㄠˇ
  if(c==='地'){if(!ZY_CJK.test(n)||'上下面板方圖點區球震鐵'.includes(n)||i<2)return 0;const w=s.substr(i-2,2);return ZY_ADV.includes(w)?1:0;}   // 慢慢地走 ˙ㄉㄜ
  if(c==='轉'&&((n==='了'&&s.substr(i+2,2)==='一圈')||s.substr(i+1,2)==='一圈'||(n==='呀'&&s[i+2]==='轉')||(p==='呀'&&s[i-2]==='轉')))return 1;   // 轉了一圈 ㄓㄨㄢˋ
  return 0;}
function zyFix(s){let hit=zyCache.get(s);if(hit!==undefined)return hit;let out='';
  for(let i=0;i<s.length;i++){const c=s[i];out+=c;if(c<'\u3400'||c>'\u9fff')continue;const v=zyPick(s,i);if(v)out+=String.fromCodePoint(0xE01E0+v);}
  if(zyCache.size>4000)zyCache.clear();zyCache.set(s,out);return out;}
