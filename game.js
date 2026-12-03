(function(){
'use strict';

/* =================== DATA =================== */
var TERR = {
  canopy:{name:'樹冠層', c:'var(--t-canopy)', ic:'🌳'},
  forest:{name:'淺山林地', c:'var(--t-forest)', ic:'🌲'},
  farm:{name:'草澤農田', c:'var(--t-farm)', ic:'🌾'},
  wet:{name:'濕地水域', c:'var(--t-wet)', ic:'💧'}
};

var NATIVES = {
  barbet:{name:'五色鳥', emoji:'🦜', cost:50, cd:7, terr:['canopy','forest'], hp:150, kind:'prod', every:10, amt:25, skill:'樹洞工匠', desc:'每 10 秒產出 25 能量。白尾八哥會來搶樹洞！'},
  spoonbill:{name:'黑面琵鷺', emoji:'🦢', cost:50, cd:7, terr:['wet'], hp:150, kind:'prod', every:8, amt:25, skill:'河口覓食', desc:'在濕地每 8 秒產出 25 能量。水被污染或被聖䴉搶食就停工。'},
  magpie:{name:'台灣藍鵲', emoji:'🐦', cost:100, cd:7, terr:['canopy','forest'], hp:200, kind:'shoot', dmg:25, every:1.5, pc:'#2F6FE0', skill:'巢邊幫手', desc:'向前射擊。旁邊再放一隻藍鵲，攻擊力翻倍！'},
  egret:{name:'小白鷺', emoji:'🕊️', cost:75, cd:7, terr:['wet','farm'], hp:180, kind:'shoot', dmg:22, every:1.4, pc:'#FFFFFF', skill:'水邊獵手', desc:'在濕地與農田穩定射擊。'},
  leopard:{name:'石虎', emoji:'🐆', cost:125, cd:15, terr:['forest'], hp:120, kind:'melee', dmg:90, every:2, reach:1.4, skill:'夜行伏擊', desc:'一擊 90 傷害的刺客，在林地很會閃避。怕遊蕩犬貓！'},
  turtle:{name:'斑龜', emoji:'🐢', cost:50, cd:20, terr:['wet','farm'], hp:1000, kind:'wall', skill:'本土巡邏', desc:'超厚的擋路牆，不攻擊。綠鬣蜥會拆牠。'},
  snake:{name:'草花蛇', emoji:'🐍', cost:75, cd:10, terr:['farm'], hp:400, kind:'melee', dmg:20, every:1, reach:0.9, skill:'本土巡邏', desc:'近身持續攻擊，很耐打。咬到海蟾蜍會中毒。'},
  fish:{name:'苦花', emoji:'🐟', cost:75, cd:10, terr:['wet'], hp:120, kind:'aura', skill:'純淨指標', desc:'周圍 8 格的夥伴攻擊 +50%。水被污染就失效。'},
  frog:{name:'台北樹蛙', emoji:'🐸', cost:50, cd:7, terr:['wet','farm'], hp:120, kind:'shoot', dmg:12, every:2, slow:true, pc:'#BFF0FF', skill:'純淨指標', desc:'吐泡泡讓敵人變慢。水被污染就停工。'},
  bear:{name:'台灣黑熊', emoji:'🐻', fx:'f-black', cost:150, cd:25, terr:['forest','canopy'], hp:1400, kind:'melee', dmg:45, every:1.5, reach:0.9, skill:'山林巨盾', desc:'超級耐打的坦克，近身拍擊。適合擋在最前面。'},
  pangolin:{name:'穿山甲', emoji:'🦔', fx:'f-pangolin', cost:75, cd:15, terr:['forest','farm'], hp:600, kind:'melee', dmg:15, every:1, reach:0.9, armor:.5, antEater:true, skill:'挖洞防禦', desc:'受到的傷害減半，一口吃掉紅火蟻。怕遊蕩犬貓！'},
  macaque:{name:'台灣獼猴', emoji:'🐒', cost:100, cd:10, terr:['canopy','forest'], hp:220, kind:'shoot', dmg:14, every:1, pc:'#F2A541', skill:'連續投擲', desc:'丟果實的快速射手，每秒攻擊一次。'},
  mikado:{name:'帝雉', emoji:'🐓', fx:'f-mikado', cost:75, cd:12, terr:['forest','canopy'], hp:200, kind:'heal', heal:10, skill:'山林守望', desc:'不攻擊，讓周圍 8 格的夥伴每秒回復 10 點生命。'},
  owl:{name:'領角鴞', emoji:'🦉', cost:125, cd:15, terr:['canopy','forest'], hp:180, kind:'snipe', dmg:50, every:3, skill:'夜間偵察', desc:'每 3 秒狙擊上下 3 列中跑最前面的外來種，被標記的敵人多受 30% 傷害。挖洞的也逃不掉。'},
  moltrechti:{name:'莫氏樹蛙', emoji:'🐸', fx:'f-molt', cost:50, cd:7, terr:['forest','wet'], hp:120, kind:'shoot', dmg:12, every:2, slow:true, pc:'#D8FFC2', skill:'泡沫巢', desc:'在林地也能工作的樹蛙，泡泡讓敵人變慢。水被污染就停工。'},
  paradise:{name:'台灣鬥魚', emoji:'🐠', cost:50, cd:10, terr:['wet','farm'], hp:150, kind:'guard', skill:'泡泡護盾', desc:'周圍 8 格的夥伴受到的傷害 −30%。水被污染就失效。'},
  salmon:{name:'櫻花鉤吻鮭', emoji:'🐟', fx:'f-salmon', cost:100, cd:20, terr:['wet'], hp:100, kind:'salmon', skill:'國寶魚', desc:'水乾淨時，同一列所有夥伴攻擊 +40%。水被污染會一直掉血。'},
  wuto:{name:'烏頭翁', emoji:'🐦', fx:'f-wuto', cost:0, cd:0, terr:['canopy','forest'], hp:150, kind:'indicator', every:10, amt:15, skill:'基因危機', desc:'花東的指標特有種。白頭翁靠近 10 秒就會被雜交同化。點牠可以暫時遷徙。'}
};

var SKILLS = {
  trap:{name:'陷阱籠', emoji:'🪤', cost:75, cd:15, target:'cell', desc:'安全移除 1 隻外來種，海蟾蜍也不會反傷。'},
  clean:{name:'淨溪行動', emoji:'🧹', cost:50, cd:20, target:'row', desc:'清除一整列的福壽螺與琵琶鼠魚，20 秒不受污染。'},
  lamp:{name:'夜間巡守燈', emoji:'🔦', cost:50, cd:18, target:'row', desc:'一整列外來種暈眩 4 秒。'}
};

var ENEMIES = {
  myna:{name:'白尾八哥', emoji:'🐦', fx:'f-black', hp:120, spd:.45, dps:10, breach:5, terr:['canopy','forest','farm'], clone:12, tip:'白尾八哥會複製分身，還會搶五色鳥的樹洞！'},
  robin:{name:'白腰鵲鴝', emoji:'🐦', fx:'f-robin', hp:150, spd:.35, dps:8, breach:5, terr:['canopy','forest','farm'], tip:'白腰鵲鴝的鳴唱會讓附近 2 格的原生種攻擊變慢。'},
  dog:{name:'遊蕩犬貓', emoji:['🐕','🐈'], hp:240, spd:.4, dps:25, breach:10, terr:['forest','farm'], vs:{leopard:2, pangolin:2}, tip:'遊蕩犬貓對石虎和穿山甲造成雙倍傷害，別正面硬碰！'},
  iguana:{name:'綠鬣蜥', emoji:'🦎', hp:450, spd:.25, dps:30, breach:12, terr:['farm','forest'], vs:{turtle:2}, tip:'綠鬣蜥皮超厚，還會拆掉斑龜防線。用移除團隊對付牠！'},
  slider:{name:'巴西龜', emoji:'🐢', fx:'f-slider', hp:350, spd:.2, dps:15, breach:10, terr:['wet','farm'], split:15, tip:'巴西龜活太久會分裂，要早點處理。'},
  ant:{name:'紅火蟻', emoji:'🐜', fx:'f-ant', hp:40, spd:.6, dps:6, breach:3, terr:['farm','forest'], group:3, tip:'紅火蟻一次來一群，速度很快！'},
  snail:{name:'福壽螺', emoji:'🐌', hp:120, spd:.15, dps:5, breach:5, terr:['wet'], pollute:true, tip:'福壽螺污染整列水域：苦花、樹蛙失效，琵鷺停產。快用淨溪行動！'},
  pleco:{name:'琵琶鼠魚', emoji:'🐟', fx:'f-pleco', hp:160, spd:.25, dps:5, breach:5, terr:['wet'], pollute:true, eggs:true, tip:'琵琶鼠魚吃魚卵，牠還活著時所有卡牌冷卻變慢。'},
  ibis:{name:'埃及聖䴉', emoji:'🦩', fx:'f-ibis', hp:250, spd:.4, dps:15, breach:10, terr:['wet','farm'], hunger:true, tip:'埃及聖䴉會搶光食物，讓同一列 2 格內的黑面琵鷺與小白鷺餓到停工。'},
  toad:{name:'海蟾蜍', emoji:'🐸', fx:'f-toad', hp:200, spd:.25, dps:10, breach:10, terr:['farm','wet','forest'], poison:60, tip:'海蟾蜍有毒！石虎和草花蛇咬牠會受傷，改用遠程攻擊或陷阱籠。'},
  bullfrog:{name:'美國牛蛙', emoji:'🐸', fx:'f-bull', hp:260, spd:.3, dps:15, breach:10, terr:['wet','farm'], eats:['frog','moltrechti'], tip:'美國牛蛙會一口吞掉台北樹蛙和莫氏樹蛙！'},
  snakehead:{name:'泰國鱧', emoji:'🐟', fx:'f-snakehead', hp:260, spd:.35, dps:20, breach:10, terr:['wet'], eats:['fish','salmon'], tip:'泰國鱧會直接吃掉苦花和櫻花鉤吻鮭！'},
  skink:{name:'多線南蜥', emoji:'🦎', fx:'f-skink', hp:160, spd:.4, dps:10, breach:5, terr:['farm','forest'], clone:14, tip:'多線南蜥繁殖很快，活太久會多出一隻！'},
  brownfrog:{name:'斑腿樹蛙', emoji:'🐸', fx:'f-brownfrog', hp:120, spd:.35, dps:8, breach:5, terr:['wet','farm','forest'], vs:{frog:3, moltrechti:3}, tip:'斑腿樹蛙會排擠本土樹蛙，對台北樹蛙、莫氏樹蛙造成 3 倍傷害！'},
  kaloula:{name:'亞洲錦蛙', emoji:'🐸', fx:'f-kaloula', hp:180, spd:.3, dps:8, breach:5, terr:['farm','wet'], burrow:true, tip:'亞洲錦蛙會鑽進土裡躲攻擊！領角鴞和陷阱籠抓得到牠。'},
  snapper:{name:'擬鱷龜', emoji:'🐢', fx:'f-snapper', hp:550, spd:.15, dps:30, breach:15, terr:['wet'], vs:{fish:2, paradise:2, salmon:2}, tip:'擬鱷龜咬力超強，會咬傷水裡的魚！用斑龜擋住，再集中火力。'},
  anole:{name:'沙氏變色蜥', emoji:'🦎', fx:'f-anole', hp:90, spd:.55, dps:6, breach:3, terr:['canopy','forest','farm'], group:2, tip:'沙氏變色蜥兩隻一組衝很快，樹上也會爬！'},
  hwt:{name:'白頭翁', emoji:'🐦', fx:'f-white', hp:100, spd:.4, dps:5, breach:3, terr:['canopy','forest','farm'], hybrid:true, tip:'白頭翁靠近烏頭翁 10 秒就會雜交！點一下烏頭翁讓牠暫時遷徙。'}
};

var LEVELS = [
  {id:1, name:'北部淺山・新手巡守', region:'北部淺山', rows:['canopy','forest','forest','farm','wet'],
   intro:'淺山是石虎與藍鵲的家，但白尾八哥、紅火蟻和福壽螺已經溜進來了。',
   pool:['barbet','spoonbill','magpie','egret','leopard','turtle','snake','frog','pangolin','macaque','owl','paradise'],
   rec:{natives:['barbet','magpie','spoonbill','turtle','snake','leopard','egret'], skills:['trap','clean']},
   recText:'建議：先放五色鳥、黑面琵鷺賺能量，再用兩隻相鄰的藍鵲守林地。',
   waves:[
     {dur:30, list:[['myna',2],['ant',1]]},
     {dur:35, list:[['myna',3],['snail',2],['dog',1]]},
     {dur:40, event:'feed', list:[['iguana',1],['dog',2],['ant',2],['myna',3]]}
   ],
   unlock:['barbet','magpie','leopard','snake','turtle','spoonbill','pangolin','macaque','owl','paradise','myna','ant','snail','iguana','dog']},
  {id:2, name:'西南濕地・七股河口', region:'西南濕地', rows:['forest','farm','wet','wet','wet'],
   intro:'黑面琵鷺來河口過冬，卻遇上埃及聖䴉搶食、海蟾蜍和牛蛙在水邊埋伏。',
   pool:['spoonbill','egret','fish','frog','turtle','snake','magpie','paradise','owl','macaque','pangolin'],
   rec:{natives:['spoonbill','egret','fish','paradise','turtle','snake','magpie'], skills:['trap','clean']},
   recText:'建議：海蟾蜍有毒，近戰別硬碰，帶陷阱籠；福壽螺和琵琶鼠魚用淨溪行動清掉。',
   waves:[
     {dur:30, list:[['snail',3],['pleco',2],['slider',1],['kaloula',1]]},
     {dur:35, list:[['ibis',3],['bullfrog',2],['toad',2],['skink',1]]},
     {dur:40, event:'release', drop:[['ibis',2],['snakehead',2]], list:[['toad',2],['slider',1],['snapper',1],['kaloula',1],['iguana',1]]}
   ],
   unlock:['egret','fish','frog','pleco','slider','ibis','bullfrog','toad','snakehead','kaloula','skink','snapper']},
  {id:3, name:'花東縱谷・烏頭翁保衛戰', region:'花東縱谷', rows:['canopy','canopy','forest','farm','wet'],
   intro:'烏頭翁只住在台灣東部和南端。被帶到東部的白頭翁正在靠近，別讓牠們混在一起！',
   indicators:[[0,1],[1,1],[2,1]],
   pool:['barbet','magpie','leopard','turtle','snake','egret','spoonbill','macaque','owl','moltrechti','pangolin'],
   rec:{natives:['barbet','magpie','leopard','turtle','snake','egret','spoonbill'], skills:['trap','lamp']},
   recText:'建議：烏頭翁全部被同化就輸了。白頭翁靠近時點烏頭翁暫時遷徙，用巡守燈定住牠們。',
   waves:[
     {dur:30, list:[['hwt',3],['myna',2],['anole',1]]},
     {dur:35, list:[['robin',3],['hwt',3],['dog',2],['brownfrog',2]]},
     {dur:40, event:'feed', list:[['iguana',2],['dog',3],['hwt',4],['robin',2],['anole',1],['brownfrog',2]]}
   ],
   unlock:['wuto','hwt','robin','moltrechti','anole','brownfrog']},
  {id:4, name:'雪霸・七家灣溪', region:'雪霸高山', rows:['canopy','canopy','forest','forest','wet'],
   intro:'冰涼的七家灣溪是櫻花鉤吻鮭的家，台灣黑熊和帝雉也住在這片山林。外來種跟著人和貨物一路爬上山了！',
   pool:['barbet','magpie','macaque','owl','bear','mikado','moltrechti','salmon','fish'], startEnergy:125,
   rec:{natives:['barbet','magpie','macaque','bear','mikado','salmon','moltrechti','owl'], skills:['trap','lamp']},
   recText:'建議：黑熊擋在前排、帝雉放在牠旁邊幫忙回血；櫻花鉤吻鮭讓溪流那一列火力大增，記得在溪裡放莫氏樹蛙一起守。',
   waves:[
     {dur:30, list:[['anole',2],['myna',1],['brownfrog',1]]},
     {dur:35, list:[['dog',2],['brownfrog',2],['robin',2],['anole',1]]},
     {dur:40, event:'feed', list:[['dog',2],['myna',2],['brownfrog',2],['anole',2],['robin',1]]}
   ],
   unlock:['bear','mikado','salmon']}
];

var EVENTS = {
  feed:{title:'人類活動事件：隨意餵食流浪動物', body:'有人在山邊餵食流浪犬貓，牠們聚集變多，接下來 20 秒進入狂暴狀態，移動與攻擊都加速。', tip:'對策：把脆弱的動物撤回避戰，用斑龜、黑熊這類耐打的夥伴擋路，再用遠程攻擊。', real:'真實世界裡，遊蕩犬貓會攻擊石虎、穿山甲等野生動物。不餵食流浪動物、帶毛孩出門要繫繩，就是在保護牠們。'},
  release:{title:'人類活動事件：不當宗教放生', body:'有人在河口放生大量埃及聖䴉與泰國鱧！地圖中央會出現閃爍的空降點，3 秒後牠們就會出現。', tip:'對策：馬上在空降點周圍補上防禦單位。', real:'真實世界裡，放生外來動物會讓牠們在野外繁殖、搶走原生動物的食物與家。愛護生命，請不要放生。'}
};

var CODEX = {
  magpie:{sci:'Urocissa caerulea', tag:'台灣特有種', hab:'低、中海拔的闊葉林與果園', fact:'藍鵲會「合作育雛」：前一年出生的哥哥姊姊會回來幫忙餵弟妹，這就是遊戲裡「巢邊幫手」的由來。'},
  barbet:{sci:'Psilopogon nuchalis', tag:'台灣特有種', hab:'低、中海拔森林與都市公園', fact:'五色鳥會在枯木上鑿出樹洞當巢，叫聲「咯、咯、咯」像在敲木魚，所以被叫作「花和尚」。'},
  wuto:{sci:'Pycnonotus taivanus', tag:'台灣特有種', hab:'花蓮、台東與恆春半島的平地', fact:'烏頭翁只分布在台灣東部與南端。白頭翁被帶進牠的家以後，兩種鳥雜交，讓純種烏頭翁越來越少。'},
  spoonbill:{sci:'Platalea minor', tag:'冬候鳥', hab:'河口、魚塭與泥灘濕地', fact:'黑面琵鷺用扁扁的、像琵琶的嘴在水裡左右掃動抓魚。每年冬天，全世界一半以上的黑面琵鷺會來台灣南部度冬。'},
  egret:{sci:'Egretta garzetta', tag:'台灣原生種', hab:'水田、溪流與濕地', fact:'小白鷺的腳趾是黃色的，好像穿了一雙黃襪子，常跟在耕田的機器後面撿小蟲小魚。'},
  leopard:{sci:'Prionailurus bengalensis', tag:'台灣原生種', hab:'淺山森林與農田交界', fact:'石虎是台灣僅存的原生野生貓科動物，數量稀少。路殺、棲地開發、毒鼠藥和遊蕩犬攻擊是牠最大的威脅。'},
  turtle:{sci:'Mauremys sinensis', tag:'台灣原生種', hab:'池塘、溝渠與溪流下游', fact:'斑龜喜歡爬到石頭或漂流木上曬太陽，讓身體變暖。外來的巴西龜會跟牠搶食物和曬背的位置。'},
  snake:{sci:'Fowlea flavipunctata', tag:'台灣原生種', hab:'水田、池塘與溝渠旁', fact:'草花蛇常在水邊捕捉青蛙和小魚，是農田生態系的一份子。遇到牠請保持距離，讓牠自己離開。'},
  fish:{sci:'Onychostoma barbatulum', tag:'台灣特有種', hab:'乾淨、清涼的溪流中上游', fact:'苦花（台灣鏟頜魚）用嘴巴刮石頭上的藻類吃，石頭上會留下一道道刮痕。有苦花的溪，代表水質很乾淨。'},
  frog:{sci:'Zhangixalus taipeianus', tag:'台灣特有種', hab:'北部低海拔的水田、草澤與樹林', fact:'台北樹蛙在冬天繁殖，會把卵產在白色泡沫做成的卵塊裡，保護寶寶不被曬乾。'},
  bear:{sci:'Ursus thibetanus formosanus', tag:'台灣特有亞種・瀕臨絕種保育類', hab:'中央山脈海拔 1000～3500 公尺的森林', fact:'台灣黑熊超過八成的食物是植物，也很愛蜂蜜和蜂蛹。胸前的 V 字形白斑是亞洲黑熊共有的特徵。'},
  pangolin:{sci:'Manis pentadactyla', tag:'台灣原生亞種（台灣穿山甲）', hab:'潮濕的低海拔森林', fact:'穿山甲像食蟻獸一樣靠吃螞蟻為生，身上披著一片片鱗片。牠是國際上極度瀕危的動物，2016 年起全球禁止買賣。'},
  macaque:{sci:'Macaca cyclopis', tag:'台灣特有種', hab:'從平地到高山的森林', fact:'台灣獼猴數量回升，2019 年從保育類改為一般類野生動物，但仍受《野生動物保育法》保護，不能任意捕捉或飼養買賣。'},
  mikado:{sci:'Syrmaticus mikado', tag:'台灣特有種', hab:'中、高海拔的針葉林、混合林與箭竹林', fact:'帝雉在清晨和黃昏最活躍，個性安靜但很有領域性。新台幣千元鈔票的背面就是帝雉！'},
  owl:{sci:'Otus lettia', tag:'台灣原生種', hab:'海拔 1200 公尺以下的闊葉林', fact:'領角鴞是台灣唯一能在都市裡見到的貓頭鷹，會在樹洞裡築巢，一次生 3 到 5 顆蛋。'},
  moltrechti:{sci:'Zhangixalus moltrechti', tag:'台灣特有種', hab:'海拔 3000 公尺以下的森林、果園和茶園', fact:'莫氏樹蛙會把卵產在水面上方的泡沫巢裡，掛在樹枝或草叢上。外來的斑腿樹蛙正在跟本土樹蛙搶地盤。'},
  paradise:{sci:'Macropodus opercularis', tag:'台灣原生種', hab:'低海拔的池塘、水田與緩慢的溝渠', fact:'台灣鬥魚的雄魚在求偶前會在水面吐泡泡，讓魚卵進入氣泡中等待孵化。因為棲地被破壞和水污染，野外越來越少見。'},
  salmon:{sci:'Oncorhynchus masou formosanus', tag:'台灣特有亞種・國寶魚', hab:'雪霸國家公園的七家灣溪等高山溪流', fact:'櫻花鉤吻鮭需要 16°C 以下的冰涼溪水，主要吃水生昆蟲的幼蟲。新台幣兩千元鈔票背面就印著牠。'},
  myna:{sci:'Acridotheres javanicus', tag:'外來入侵種', origin:'東南亞（印尼爪哇一帶）', how:'被當成寵物鳥飼養後逃出或被放生。', harm:'數量多、很適應城市，會搶走原生鳥類的樹洞與食物，讓本土的八哥越來越少。'},
  robin:{sci:'Copsychus malabaricus', tag:'外來入侵種', origin:'南亞與東南亞', how:'因為叫聲好聽被當成籠鳥飼養，逃出或被放生。', harm:'領域性強，會跟本土鳥類搶地盤和巢位。'},
  dog:{sci:'', tag:'人為造成的威脅', origin:'被棄養或在戶外被餵養、繁殖的家犬與家貓', how:'棄養、放養和隨意餵食，讓遊蕩犬貓越來越多。', harm:'會追咬石虎、穿山甲等野生動物，也可能傳播犬瘟熱等疾病。'},
  iguana:{sci:'Iguana iguana', tag:'外來入侵種', origin:'中美洲與南美洲', how:'寵物飼主棄養。', harm:'大量啃食農作物，還會在堤防和河岸挖洞，讓土堤變得不穩。'},
  slider:{sci:'Trachemys scripta elegans', tag:'外來入侵種', origin:'美國中南部', how:'寵物棄養與放生。', harm:'跟斑龜等原生淡水龜搶食物、搶曬背的位置。'},
  ant:{sci:'Solenopsis invicta', tag:'外來入侵種', origin:'南美洲', how:'跟著貨物、草皮或土壤進入台灣，2003 年在桃園被發現。', harm:'會叮咬人和地面上的小動物、雛鳥，也會破壞農業。'},
  snail:{sci:'Pomacea canaliculata', tag:'外來入侵種', origin:'南美洲', how:'當年被引進來當作食用螺養殖，後來流入野外。', harm:'大量啃食秧苗與水生植物，粉紅色的卵塊在水邊到處可見。'},
  pleco:{sci:'Pterygoplichthys spp.', tag:'外來入侵種', origin:'南美洲', how:'被當成「清潔魚」飼養，長太大後被丟到河裡。', harm:'會吃掉原生魚的魚卵，還會在河岸挖洞。'},
  ibis:{sci:'Threskiornis aethiopicus', tag:'外來入侵種', origin:'非洲', how:'從鳥園等飼養場所逃出，在野外繁殖。', harm:'什麼都吃，在濕地跟本土鷺鷥與水鳥搶食物和築巢的樹。'},
  toad:{sci:'Rhinella marina', tag:'外來入侵種', origin:'中美洲與南美洲', how:'可能經由寵物買賣等人為方式進入。', harm:'耳後腺有毒，吃了牠的蛇和小型動物可能會中毒死亡。'},
  bullfrog:{sci:'Lithobates catesbeianus', tag:'外來入侵種', origin:'北美洲', how:'食用蛙養殖場逃出或被放生。', harm:'體型大、胃口大，會吞食原生的小型蛙類。'},
  snakehead:{sci:'', tag:'外來入侵種', origin:'東南亞', how:'因為釣魚或放生被放進水庫與溪流。', harm:'兇猛的掠食魚，會吃掉同一片水域的原生魚蝦。'},
  skink:{sci:'Eutropis multifasciata', tag:'外來入侵種', origin:'南亞與東南亞', how:'經由人為活動進入台灣，在南部低海拔地區建立族群。', harm:'數量多、繁殖快，可能跟本土蜥蜴搶食物與地盤。'},
  brownfrog:{sci:'Polypedates megacephalus', tag:'外來入侵種', origin:'中國南部與東南亞', how:'2006 年在彰化田尾首次被發現。牠的吸盤會吸附在園藝植物上，跟著盆栽被運到各地，現在除了台東幾乎全台都有。', harm:'蝌蚪會跟本土蛙類競爭，有些地方的布氏樹蛙叫聲明顯變少，甚至有捕食原生蛙類的紀錄。'},
  kaloula:{sci:'Kaloula pulchra', tag:'外來入侵種', origin:'東南亞', how:'約 20 年前在高雄林園首度被發現，之後擴散到台南、恆春，並往北到雲林、嘉義。', harm:'可能影響小雨蛙、蟾蜍等本土蛙類的生存空間。'},
  snapper:{sci:'Chelydra serpentina', tag:'外來入侵種・禁止飼養', origin:'美洲', how:'被當成寵物飼養後棄養。2023 年在台東市區首次於戶外被發現。', harm:'沒有天敵，咬力強到可能讓人骨折，一次能產將近 100 顆卵。現在已禁止輸入和飼養，棄養會被罰 2 萬到 10 萬元。'},
  anole:{sci:'Anolis sagrei', tag:'外來入侵種', origin:'中美洲與南美洲', how:'2000 年在嘉義縣水上鄉首次被記錄，會跟著苗木和農作物運輸擴散，花蓮也有發現。', harm:'跟斯文豪氏攀蜥、草蜥等本土蜥蜴搶棲地和食物，也可能吃掉幼蜥和小蛙。'},
  hwt:{sci:'Pycnonotus sinensis', tag:'西部原生、東部外來', origin:'台灣西部與中國南方', how:'被放生或隨著棲地改變進入花東地區。', harm:'在花東與烏頭翁雜交，讓純種烏頭翁越來越少。原生種「放錯地方」，也會變成入侵問題。'}
};

/* =================== SAVE =================== */
/* 進度分帳號存：訪客一份、每個登入的帳號各一份，共用平板時不會混在一起 */
var SAVE_KEY = 'islandDefense.v1';
function lsGet(k){ try { return localStorage.getItem(k); } catch(e) { return null; } }
function lsSet(k, v){ try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch(e) {} }
var SESSION = null;
try { SESSION = JSON.parse(lsGet('island-session') || 'null'); } catch(e) {}
var save;
function saveKey(){ return SAVE_KEY + (SESSION ? ':' + SESSION.uid : ''); }
function loadSave(){
  save = {stars:{}, codex:[], seenRules:false};
  try { var raw = lsGet(saveKey()); if (raw) { var s = JSON.parse(raw); if (s && typeof s === 'object') save = Object.assign(save, s); } } catch(e) {}
  if (SESSION) save.seenRules = true;
  if (!Array.isArray(save.codex)) save.codex = [];
  rebuildCodex(); // 新增的物種：已經過關的玩家也會直接收進圖鑑
}
function persist(){ lsSet(saveKey(), JSON.stringify(save)); }
function rebuildCodex(){
  LEVELS.forEach(function(L){ if ((save.stars[L.id]||0) > 0) L.unlock.forEach(function(k){ if (save.codex.indexOf(k) < 0) save.codex.push(k); }); });
}
loadSave();

/* =================== CLOUD（Google Apps Script） =================== */
var CFG = window.ISLAND_CONFIG || {};
var GAS_RE = /^https:\/\/script\.google\.com\/macros\/s\/([A-Za-z0-9_-]+)\/exec$/;
var API = String(CFG.apiUrl || '').trim() || lsGet('island-api') || '';
var CLOUD = {config:null, board:null};
function codeToUrl(code){
  code = String(code || '').trim();
  var m = code.match(/[#&]c=([A-Za-z0-9_-]+)/); if (m) code = m[1];
  if (GAS_RE.test(code)) return code;
  return /^[A-Za-z0-9_-]{20,}$/.test(code) ? 'https://script.google.com/macros/s/' + code + '/exec' : '';
}
function api(action, data){
  if (!API) return Promise.resolve({ok:false, error:'offline'});
  var body = Object.assign({action:action}, data || {});
  var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  var timer = setTimeout(function(){ if (ctl) ctl.abort(); }, 30000);
  return fetch(API, {method:'POST', body:JSON.stringify(body), headers:{'Content-Type':'text/plain;charset=utf-8'}, signal: ctl ? ctl.signal : undefined, redirect:'follow'})
    .then(function(res){ return res.text(); })
    .then(function(text){ try { return JSON.parse(text); } catch(e) { return {ok:false, error:'not_json'}; } })
    .catch(function(e){ return {ok:false, error: e && e.name === 'AbortError' ? 'timeout' : 'network'}; })
    .then(function(r){ clearTimeout(timer); return r; });
}
var ERR = {
  bad_name:'暱稱要 1 到 12 個字，只能用中文、英文、數字、空格、- 或 _，不能用符號開頭。',
  bad_pin:'密碼要剛好 4 個數字。',
  name_taken:'這個暱稱已經有人用了，換一個試試看。',
  bad_invite:'邀請碼不對，請向提供連結的管理者確認。',
  bad_login:'暱稱或密碼不對。',
  locked:'密碼錯太多次了，請 15 分鐘後再試。',
  busy:'現在使用的人太多，請稍等一下再試。',
  busy_register:'這一小時註冊的人太多了，請晚一點再試。',
  closed:'目前暫停註冊新帳號。',
  maintenance:'系統維護中，成績先存在這台裝置。',
  bad_pow:'驗證失敗，請重新整理頁面再試一次。',
  slow_down:'上傳太頻繁了，休息一下再玩吧。',
  level_locked:'雲端紀錄裡還沒通過前一關，這一局的成績沒有上傳。',
  bad_result:'這一局的成績資料不完整，沒有上傳。',
  auth:'登入已過期，請重新登入。',
  network:'連不上伺服器，請確認網路。',
  timeout:'伺服器回應太慢，請再試一次。',
  not_json:'伺服器沒有正常回應，請管理者確認 Apps Script 部署的存取權是「所有人」。',
  server:'伺服器發生錯誤，請稍後再試。',
  offline:'這台裝置還沒連上雲端。',
  unknown_action:'伺服器版本太舊，請管理者更新 Apps Script 並部署新版本。'
};
function errMsg(r){ return (r && ERR[r.error]) || (r && r.error ? '發生錯誤（' + r.error + '）' : ERR.network); }
function proofOfWork(name, prefix){
  var ts = Date.now(), enc = new TextEncoder(), n = 0;
  function step(){
    var batch = [];
    for (var i = 0; i < 200; i++, n++) batch.push(crypto.subtle.digest('SHA-256', enc.encode(name + '|' + ts + '|' + n)).then((function(k){ return function(buf){ return {k:k, buf:buf}; }; })(n)));
    return Promise.all(batch).then(function(list){
      for (var j = 0; j < list.length; j++) {
        var hex = Array.prototype.map.call(new Uint8Array(list[j].buf).slice(0, 4), function(b){ return ('0' + b.toString(16)).slice(-2); }).join('');
        if (hex.indexOf(prefix) === 0) return {ts:ts, nonce:String(list[j].k)};
      }
      if (n > 5e6) throw new Error('pow');
      return step();
    });
  }
  return step();
}
function connectWith(url){
  var prev = API; API = url;
  return api('ping').then(function(r){
    if (r && r.ok && r.service === 'island') { lsSet('island-api', url); return true; }
    API = prev; return false;
  });
}
function setSession(r){
  SESSION = {token:r.token, uid:r.profile.id, name:r.profile.name};
  lsSet('island-session', JSON.stringify(SESSION));
  loadSave();
  adoptServer(r);
}
/* 雲端與這台裝置的星等取最大值；裝置上比較多就同步上去 */
function adoptServer(r){
  if (!r || !r.stars) return;
  var up = false, stars = [];
  LEVELS.forEach(function(L, i){
    var local = save.stars[L.id] || 0, remote = Number(r.stars[i]) || 0;
    save.stars[L.id] = Math.max(local, remote);
    if (local > remote) up = true;
    stars.push(save.stars[L.id]);
  });
  save.best = r.best || save.best;
  rebuildCodex(); persist();
  if (up) api('sync', {token:SESSION.token, stars:stars});
}
function logout(){
  if (SESSION) api('logout', {token:SESSION.token});
  SESSION = null; lsSet('island-session', null);
  loadSave(); showHome();
}
function disconnect(){
  if (SESSION) { api('logout', {token:SESSION.token}); SESSION = null; lsSet('island-session', null); }
  API = ''; lsSet('island-api', null); lsSet('island-invite', null);
  try { history.replaceState(null, '', location.pathname); } catch(e) {}
  loadSave(); showHome();
}
/* 上傳失敗的成績先存起來，下次回首頁時補傳一筆 */
function pendingKey(){ return 'island-pending:' + (SESSION ? SESSION.uid : ''); }
function getPending(){ try { return JSON.parse(lsGet(pendingKey()) || '[]'); } catch(e) { return []; } }
function setPending(list){ lsSet(pendingKey(), list.length ? JSON.stringify(list.slice(-5)) : null); }
function uploadResult(res){
  if (!SESSION || !API) return Promise.resolve({ok:false, error:'offline'});
  return api('result', Object.assign({token:SESSION.token}, res)).then(function(r){
    if (r && r.ok) { adoptServer(r); CLOUD.board = null; }
    else if (r && (r.error === 'network' || r.error === 'timeout' || r.error === 'busy' || r.error === 'maintenance' || r.error === 'slow_down')) setPending(getPending().concat([res]));
    else if (r && r.error === 'auth') { SESSION = null; lsSet('island-session', null); }
    return r;
  });
}
function flushPending(){
  var list = getPending(); if (!list.length || !SESSION || !API) return;
  var first = list.shift(); setPending(list);
  uploadResult(first);
}
function unlocked(levelId){ if (levelId === 1) return true; return (save.stars[levelId-1]||0) > 0; }

/* =================== SFX（Web Audio 合成音效，零外部檔案、離線可用） =================== */
var SFX = (function(){
  var ctx = null, muted = lsGet('island-mute') === '1';
  function ensure(){
    if (muted) return null;
    try {
      if (!ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch(e) { return null; }
  }
  function tone(freq, dur, type, vol, delay, slideTo){
    var c = ensure(); if (!c) return;
    var t = c.currentTime + (delay || 0);
    var osc = c.createOscillator(), g = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol || 0.08, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(c.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  }
  function vib(pat){ if (!muted && navigator.vibrate) try { navigator.vibrate(pat); } catch(e) {} }
  function play(kind){
    if (muted) return;
    if (kind === 'tap') { tone(620, 0.04, 'sine', 0.045); }
    else if (kind === 'place') { tone(440, 0.07, 'triangle', 0.09, 0, 587); tone(659, 0.09, 'sine', 0.07, 0.05); vib(12); }
    else if (kind === 'warn') { tone(240, 0.09, 'sawtooth', 0.05, 0, 170); vib(25); }
    else if (kind === 'coin') { tone(880, 0.06, 'sine', 0.035); tone(1175, 0.08, 'sine', 0.03, 0.05); }
    else if (kind === 'kill') { tone(523, 0.06, 'triangle', 0.07, 0, 784); }
    else if (kind === 'hit') { tone(160, 0.16, 'triangle', 0.12, 0, 58); vib([30, 35, 30]); }
    else if (kind === 'skill') { tone(587, 0.09, 'triangle', 0.08, 0, 880); tone(1046, 0.12, 'sine', 0.07, 0.07); vib(18); }
    else if (kind === 'ultReady') { [523,659,784,1046].forEach(function(f,i){ tone(f, 0.1, 'triangle', 0.07, i*0.06); }); }
    else if (kind === 'wave') { tone(392, 0.1, 'triangle', 0.08); tone(523, 0.16, 'triangle', 0.09, 0.1); }
    else if (kind === 'win') { [523,659,784,1046].forEach(function(f,i){ tone(f, 0.16, 'triangle', 0.09, i*0.09); }); }
    else if (kind === 'lose') { [330,294,247,196].forEach(function(f,i){ tone(f, 0.16, 'sine', 0.08, i*0.11); }); }
  }
  return {
    play: play,
    isMuted: function(){ return muted; },
    toggle: function(){ muted = !muted; lsSet('island-mute', muted ? '1' : null); if (!muted) play('tap'); syncMuteBtn(); return muted; }
  };
})();
function syncMuteBtn(){
  var m = SFX.isMuted();
  var b = document.getElementById('bMute');
  if (b) { b.textContent = m ? '🔇' : '🔊'; b.setAttribute('aria-label', m ? '開啟音效' : '靜音'); b.classList.toggle('on', !m); }
  var mb = document.getElementById('mMute');
  if (mb) mb.textContent = m ? '🔇 音效：關' : '🔊 音效：開';
}

/* =================== HELPERS =================== */
var app = document.getElementById('app');
var modal = document.getElementById('modal');
var dialog = document.getElementById('dialog');
var modalOpts = null;
function h(html){ var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
function emojiOf(def){ return Array.isArray(def.emoji) ? def.emoji[0] : def.emoji; }
function tok(def, inv, extra){ return '<span class="tok '+(inv?'inv ':'')+(extra||'')+'"><span class="'+(def.fx||'')+'">'+emojiOf(def)+'</span></span>'; }
function starStr(n){ var s=''; for (var i=0;i<3;i++) s += i<n ? '★' : '<span class="off">★</span>'; return s; }
function terrDots(list){ return list.map(function(t){ return '<i style="background:'+TERR[t].c+'" title="'+TERR[t].name+'">'+TERR[t].ic+'</i>'; }).join(''); }
function chipT(t){ return '<span class="chip" style="background:'+TERR[t].c+'">'+TERR[t].ic+' '+TERR[t].name+'</span>'; }
function openModal(html, opts){ modalOpts = opts || null; dialog.innerHTML = html; modal.hidden = false; var b = dialog.querySelector('button'); if (b) b.focus(); }
function closeModal(runCb){
  var cb = runCb && modalOpts && modalOpts.onClose;
  modalOpts = null; modal.hidden = true; dialog.innerHTML='';
  if (cb) cb();
}
modal.addEventListener('click', function(e){
  if (e.target === modal && (!modalOpts || !modalOpts.locked)) closeModal(true);
});
document.addEventListener('keydown', function(e){
  if (e.key !== 'Escape') return;
  if (!modal.hidden) { if (!modalOpts || !modalOpts.locked) closeModal(true); }
  else if (G && G.sel) setSel(null);
});
function cancelDrag(){
  if (!drag) return;
  clearTimeout(drag.lp);
  if (drag.el) drag.el.classList.remove('press');
  if (drag.ghost) drag.ghost.remove();
  document.body.classList.remove('dragging');
  clearHL();
  drag = null;
}
document.addEventListener('visibilitychange', function(){
  if (document.hidden) {
    cancelDrag();
    if (G && !G.over && !G.paused && modal.hidden) pauseMenu();
  } else {
    lastTs = performance.now();
  }
});

/* =================== HOME =================== */
function showHome(){
  stopGame();
  document.body.style.overflow = ''; document.documentElement.classList.remove('lock');
  var lv = LEVELS.map(function(L){
    var lock = !unlocked(L.id);
    var mini = L.rows.map(function(t){ return '<div style="background:'+TERR[t].c+'"></div>'; }).join('');
    return '<button class="lvl'+(lock?' locked':'')+'" data-lvl="'+L.id+'" '+(lock?'aria-disabled="true"':'')+'>'+
      '<span class="num">第 '+L.id+' 關 · '+L.region+'</span><h3>'+L.name.split('・')[1]+'</h3>'+
      '<div class="mini">'+mini+'</div>'+
      '<div class="meta"><span>'+(lock?'🔒 通過上一關解鎖':'3 個入侵波次')+'</span><span class="stars">'+starStr(save.stars[L.id]||0)+'</span></div></button>';
  }).join('');
  var natives = ['magpie','barbet','leopard','spoonbill','fish','frog'].map(function(k){ return tok(NATIVES[k]); }).join('');
  var inv = ['myna','iguana','toad','snail'].map(function(k){ return tok(ENEMIES[k], true); }).join('');
  app.innerHTML =
  '<div class="screen"><div class="wrap">'+
   acctBar()+
   '<section class="hero"><div class="eyebrow">台灣生態巡守員招募中</div><h1>島嶼防線：本土保衛戰</h1>'+
   '<p>外來入侵種正一波波溜進台灣的森林、農田與濕地。把原生動物卡牌部署在對的地形上，守住核心棲地，讓生物多樣性指數維持在 60% 以上！</p>'+
   '<div class="parade">'+natives+'<span class="vs">VS</span>'+inv+'</div></section>'+
   '<h2>選擇關卡</h2><div class="levels">'+lv+'</div>'+
   '<h2>新手三大口訣</h2>'+
   '<div class="rules">'+
     '<div class="rule"><b>1. 看地形放動物</b>卡牌上的 🌳🌲🌾💧 就是適合的地形。拖曳時亮綠色可以放，亮紅色會戰力減半。長按卡牌可以看說明。</div>'+
     '<div class="rule"><b>2. 先保資源再輸出</b>開場先放五色鳥、黑面琵鷺賺能量，後面才擋得住大軍。</div>'+
     '<div class="rule"><b>3. 善用人類支援卡</b>遇到有毒的海蟾蜍或一大群綠鬣蜥，別硬碰硬，呼叫移除團隊！</div>'+
   '</div>'+
   '<div class="row-actions"><button class="btn sun" id="toCodex">📖 生態圖鑑（'+save.codex.length+' / '+Object.keys(CODEX).length+'）</button><button class="btn" id="howto">怎麼玩？</button>'+(API?'<button class="btn" id="toBoard">🏆 排行榜</button>':'')+(isStandalone()?'':'<button class="btn primary" id="toInstall">📲 安裝成 App</button>')+'</div>'+
   '<div class="slogan">不棄養・不放生・不餵食</div>'+
  '</div></div>';
  app.querySelectorAll('.lvl').forEach(function(b){ b.addEventListener('click', function(){ var id=+b.dataset.lvl; if (!unlocked(id)) { b.classList.add('shake'); setTimeout(function(){b.classList.remove('shake');},300); return; } showPrep(id); }); });
  document.getElementById('toCodex').onclick = function(){ showCodex('native'); };
  document.getElementById('howto').onclick = showHowTo;
  var tb = document.getElementById('toBoard'); if (tb) tb.onclick = function(){ showBoard(1); };
  var ti = document.getElementById('toInstall'); if (ti) ti.onclick = showInstall;
  bindAcct();
  flushPending();
}

/* ---------- 安裝成 App（PWA） ---------- */
var installPrompt = null;
window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); installPrompt = e; });
window.addEventListener('appinstalled', function(){ installPrompt = null; var b = document.getElementById('toInstall'); if (b) b.remove(); });
function isStandalone(){ return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
function isIOS(){ return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
var safeProbe = null;
function measureSafeEnv(){
  if (!safeProbe && document.body) {
    safeProbe = document.createElement('div');
    safeProbe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
    document.body.appendChild(safeProbe);
  }
  if (!safeProbe) return {t:0, r:0, b:0, l:0};
  var cs = getComputedStyle(safeProbe);
  return { t:parseFloat(cs.paddingTop)||0, r:parseFloat(cs.paddingRight)||0, b:parseFloat(cs.paddingBottom)||0, l:parseFloat(cs.paddingLeft)||0 };
}
function syncSafeArea(){
  var root = document.documentElement.style;
  var topFb = 0, botFb = 0, sideFb = 0;
  if (isIOS() && isStandalone()) {
    var env = measureSafeEnv();
    var sw = Math.min(screen.width, screen.height);
    var sh = Math.max(screen.width, screen.height);
    var portrait = window.innerHeight >= window.innerWidth;
    var isPhone = sw < 744;
    var isIsland = isPhone && sh >= 852 && sh !== 896 && sh !== 926;
    if (portrait) {
      if (isPhone && sh >= 812) {
        var needTop = isIsland ? (sh === 874 || sh >= 956 ? 62 : 59) : 48;
        if (env.t < (isIsland ? 54 : 40)) topFb = needTop;
        if (env.b < 20) botFb = 24;
      } else if (isPhone) {
        if (env.t < 20 && sh - window.innerHeight < 16) topFb = 20;
      } else {
        if (env.t < 20 && sh - window.innerHeight < 16) topFb = 24;
      }
    } else if (isPhone && sh >= 812) {
      var needSide = isIsland ? (sh === 874 || sh >= 956 ? 62 : 59) : 48;
      if (env.l < 20 && env.r < 20) sideFb = needSide;
    }
  }
  root.setProperty('--safe-top-fb', topFb + 'px');
  root.setProperty('--safe-bottom-fb', botFb + 'px');
  root.setProperty('--safe-side-fb', sideFb + 'px');
}
function onViewportChange(){ syncSafeArea(); if (G) layout(); }
window.addEventListener('resize', onViewportChange);
window.addEventListener('orientationchange', function(){ onViewportChange(); setTimeout(onViewportChange, 150); setTimeout(onViewportChange, 400); });
if (window.visualViewport) window.visualViewport.addEventListener('resize', onViewportChange);
function showInstall(){
  if (installPrompt) {
    var pr = installPrompt; installPrompt = null;
    pr.prompt();
    if (pr.userChoice) pr.userChoice.then(function(c){ if (c && c.outcome === 'accepted') { var b = document.getElementById('toInstall'); if (b) b.remove(); } });
    return;
  }
  var conn = API ? '<div class="real">這台裝置已經連上雲端，連線碼記在網址裡，安裝後打開就是連線好的狀態。</div>' : '';
  var body;
  if (isIOS()) {
    var notSafari = /CriOS|FxiOS|EdgiOS|Line\/|FBAN|Instagram/.test(navigator.userAgent);
    body = (notSafari ? '<div class="warn">建議先用 <b>Safari</b> 打開這個網頁再安裝。</div>' : '')+
      '<ol class="steps"><li>按畫面下方（iPad 在右上角）的 <b>分享</b> 按鈕 <span class="ico">⬆︎</span></li><li>往下滑，選 <b>加入主畫面</b></li><li>右上角按 <b>新增</b>，主畫面就會出現「島嶼防線」</li></ol>';
  } else {
    body = '<ol class="steps"><li><b>Android 手機／平板（Chrome）</b>：按右上角 <b>⋮</b> → <b>安裝應用程式</b> 或 <b>加到主畫面</b></li>'+
      '<li><b>電腦（Chrome、Edge）</b>：按網址列右邊的 <b>安裝</b> 圖示，或選單裡的「安裝島嶼防線」</li>'+
      '<li><b>Mac 的 Safari</b>：選單列 <b>檔案</b> → <b>加入 Dock</b></li></ol>';
  }
  openModal('<h2>📲 安裝成 App</h2><p>安裝後會出現在主畫面，打開就是全螢幕，沒有網路也能以訪客模式玩。</p>'+body+conn+'<button class="btn primary" id="mOk">知道了</button>');
  document.getElementById('mOk').onclick = closeModal;
}

function acctBar(){
  var inner;
  if (!API) inner = '<span>👋 訪客模式：進度只存在這台裝置</span><span class="acct-actions"><button class="btn small" id="aConnect">輸入連線碼</button></span>';
  else if (!SESSION) inner = '<span>☁️ 已連上雲端，登入後成績會上傳、可以上排行榜</span><span class="acct-actions"><button class="btn small primary" id="aLogin">登入</button><button class="btn small" id="aReg">註冊</button></span>';
  else inner = '<span>🧑‍🌾 巡守員 <b>'+esc(SESSION.name)+'</b>，成績會自動上傳</span><span class="acct-actions"><button class="btn small" id="aOut">登出</button></span>';
  return '<div class="acct">'+inner+'</div>';
}
function bindAcct(){
  var b;
  if ((b = document.getElementById('aConnect'))) b.onclick = showConnect;
  if ((b = document.getElementById('aLogin'))) b.onclick = function(){ showAuth('login'); };
  if ((b = document.getElementById('aReg'))) b.onclick = function(){ showAuth('register'); };
  if ((b = document.getElementById('aOut'))) b.onclick = logout;
}
function showConnect(){
  openModal('<h2>連上雲端</h2><p>請向管理者索取連線連結、QR 碼或連線碼。這台裝置連過一次就會記住。</p>'+
    '<form id="fConn" class="form"><label for="cCode">連線碼</label><textarea id="cCode" rows="3" autocomplete="off" spellcheck="false" placeholder="貼上連線碼或連線連結"></textarea>'+
    '<div class="err" id="fErr" role="alert"></div>'+
    '<div class="row-actions"><button class="btn primary" type="submit" id="cGo">連線</button><button class="btn" type="button" id="mX">取消</button></div></form>');
  document.getElementById('mX').onclick = closeModal;
  document.getElementById('fConn').addEventListener('submit', function(e){
    e.preventDefault();
    var url = codeToUrl(document.getElementById('cCode').value), errEl = document.getElementById('fErr'), go = document.getElementById('cGo');
    if (!url) { errEl.textContent = '連線碼格式不對，請確認有沒有複製完整。'; return; }
    go.disabled = true; go.textContent = '連線中…';
    connectWith(url).then(function(okk){
      if (okk) { keepCodeInUrl(); closeModal(); showHome(); showAuth('login'); }
      else { go.disabled = false; go.textContent = '連線'; errEl.textContent = '連不上，請確認連線碼正確、網路有通。'; }
    });
  });
}
function showAuth(mode){
  var reg = mode === 'register';
  openModal('<h2>'+(reg?'註冊巡守員帳號':'登入')+'</h2>'+
    (reg?'<p style="color:var(--ink2);font-size:14px">暱稱請不要用真實全名。密碼是 4 個數字，請記好。</p>':'')+
    '<form id="fAuth" class="form"><label for="aName">暱稱</label><input id="aName" maxlength="12" autocomplete="username" required>'+
    '<label for="aPin">4 位數密碼</label><input id="aPin" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="'+(reg?'new-password':'current-password')+'" type="password" required>'+
    '<div id="invWrap" hidden><label for="aInv">邀請碼</label><input id="aInv" autocomplete="off"></div>'+
    (reg && lsGet('island-invite') ? '<p class="up" id="invNote">✓ 已經從連線連結帶入邀請碼</p>' : '')+
    '<div class="err" id="fErr" role="alert"></div>'+
    '<div class="row-actions"><button class="btn primary" type="submit" id="aGo">'+(reg?'註冊':'登入')+'</button><button class="btn" type="button" id="mX">取消</button>'+
    '<button class="btn small" type="button" id="aSwap" style="margin-left:auto">'+(reg?'已經有帳號？登入':'還沒有帳號？註冊')+'</button></div></form>');
  document.getElementById('mX').onclick = closeModal;
  document.getElementById('aSwap').onclick = function(){ showAuth(reg?'login':'register'); };
  var savedInv = lsGet('island-invite') || '';
  if (reg) { document.getElementById('aInv').value = savedInv;
    api('config').then(function(c){ if (c && c.ok) { CLOUD.config = c; var w = document.getElementById('invWrap'); if (w) w.hidden = !c.inviteRequired || !!savedInv; } }); }
  document.getElementById('fAuth').addEventListener('submit', function(e){
    e.preventDefault();
    var name = document.getElementById('aName').value.trim(), pin = document.getElementById('aPin').value.trim();
    var errEl = document.getElementById('fErr'), go = document.getElementById('aGo');
    if (!/^\d{4}$/.test(pin)) { errEl.textContent = ERR.bad_pin; return; }
    go.disabled = true; errEl.textContent = '';
    var done = function(r){
      if (r && r.ok) { setSession(r); closeModal(); showHome(); return; }
      go.disabled = false; go.textContent = reg?'註冊':'登入';
      errEl.textContent = errMsg(r) + (r && r.error === 'bad_login' && r.left > 0 ? '（還可以試 '+r.left+' 次）' : '');
      if (r && r.error === 'bad_invite') { lsSet('island-invite', null); var w = document.getElementById('invWrap'), n = document.getElementById('invNote'); if (w) w.hidden = false; if (n) n.remove(); }
    };
    if (!reg) { go.textContent = '登入中…'; api('login', {name:name, pin:pin}).then(done); return; }
    go.textContent = '準備中…';
    var prefix = (CLOUD.config && CLOUD.config.powPrefix) || '000';
    proofOfWork(name, prefix).then(function(pw){
      go.textContent = '註冊中…';
      return api('register', Object.assign({name:name, pin:pin, invite:(document.getElementById('aInv')||{}).value || ''}, pw));
    }).then(done, function(){ done({ok:false, error:'bad_pow'}); });
  });
  setTimeout(function(){ var n = document.getElementById('aName'); if (n) n.focus(); }, 50);
}
function showBoard(level){
  var draw = function(boards, msg){
    var tabs = LEVELS.map(function(L){ return '<button data-l="'+L.id+'" class="'+(L.id===level?'on':'')+'">第 '+L.id+' 關</button>'; }).join('');
    var rows = msg ? '<p>'+msg+'</p>' : (boards[level-1] && boards[level-1].length ? '<ol class="board-list">'+boards[level-1].map(function(x, i){
      var me = SESSION && x.name === SESSION.name;
      return '<li class="'+(me?'me':'')+'"><span class="rk">'+(i+1)+'</span><span class="who">'+esc(x.name)+'</span><span class="stars">'+starStr(x.stars)+'</span><b>'+x.score+'</b></li>'; }).join('')+'</ol>' : '<p>還沒有人通過這一關，搶下第一名吧！</p>');
    openModal('<h2>🏆 排行榜</h2><div class="tabs">'+tabs+'</div>'+rows+'<p style="font-size:12px;color:var(--ink2)">分數＝生物多樣性 × 10 ＋ 存活原生種 × 50，每分鐘更新一次。</p><button class="btn primary" id="mOk">關閉</button>');
    document.getElementById('mOk').onclick = closeModal;
    dialog.querySelectorAll('.tabs button').forEach(function(b){ b.onclick = function(){ level = +b.dataset.l; draw(boards); }; });
  };
  if (CLOUD.board && Date.now() - CLOUD.board.at < 60000) return draw(CLOUD.board.data);
  draw([], '讀取中…');
  api('board').then(function(r){
    if (r && r.ok) { CLOUD.board = {at:Date.now(), data:r.boards}; draw(r.boards); }
    else draw([], errMsg(r));
  });
}

function showHowTo(){
  var retut = save.tutDone ? '<button class="btn" id="mTut">重看第 1 關教學</button>' : '';
  openModal('<h2>怎麼玩？</h2>'+
   '<p><b>1. 準備：</b>看地形和敵軍預告，挑 6 到 8 張原生動物卡和 2 張巡守員技能卡。</p>'+
   '<p><b>2. 部署：</b>把卡牌<b>拖曳</b>到格子上（也可以先點卡牌、再點格子）。每張卡要花生態能量 ⚡，能量每秒會自己增加。拖曳時<b>亮綠色</b>格子是適合的地形，<b>亮紅色</b>格子戰力減半。<b>長按卡牌</b>（電腦按右鍵）或<b>點場上的動物／外來種</b>可以看技能與即時狀態。</p>'+
   '<p><b>3. 防守：</b>外來種從右邊進攻，走到最左邊的「核心棲地」就會扣生物多樣性指數。</p>'+
   '<p><b>4. 大絕招：</b>打倒外來種會讓「人類影響計量表」變綠，集滿後把「移除團隊」拖到敵人最多的地方！</p>'+
   '<p><b>5. 過關：</b>擋完 3 波且指數 ≥ 60% 就過關，≥ 90% 是三星完美保育。通關會解鎖生態圖鑑。</p>'+
   '<div class="row-actions"><button class="btn primary" id="mOk">知道了</button>'+retut+'</div>');
  document.getElementById('mOk').onclick = closeModal;
  var mt = document.getElementById('mTut');
  if (mt) mt.onclick = function(){ save.tutDone = false; persist(); closeModal(); var L = LEVELS[0]; deck = {level:1, natives:L.rec.natives.slice(), skills:L.rec.skills.slice()}; startGame(L); };
}

/* =================== PREP =================== */
var deck = {natives:[], skills:[]};
function showPrep(id){
  stopGame();
  document.body.style.overflow = ''; document.documentElement.classList.remove('lock');
  var L = LEVELS[id-1];
  if (!deck.level || deck.level !== id) deck = {level:id, natives:L.rec.natives.slice(), skills:L.rec.skills.slice()};
  var types = [];
  L.waves.forEach(function(w){ (w.list||[]).concat(w.drop||[]).forEach(function(p){ if (types.indexOf(p[0])<0) types.push(p[0]); }); });
  var fits = {};
  L.pool.forEach(function(k){ NATIVES[k].terr.forEach(function(t){ (fits[t]=fits[t]||[]).push(NATIVES[k].name); }); });
  var tmap = L.rows.map(function(t,i){
    var ind = (L.indicators||[]).some(function(p){return p[0]===i;}) ? ' 🐦烏頭翁' : '';
    return '<div class="trow" style="background:'+TERR[t].c+'">'+TERR[t].ic+' '+TERR[t].name+ind+'<span class="fits">適合：'+(fits[t]||[]).slice(0,3).join('、')+'</span></div>';
  }).join('');
  var elist = types.map(function(k){ var E=ENEMIES[k]; return '<div class="enemy-item">'+tok(E,true)+'<div><b>'+E.name+'</b><small>'+E.tip+'</small></div></div>'; }).join('');
  var evs = L.waves.filter(function(w){return w.event;}).map(function(w){ return '<div class="enemy-item" style="background:#FFF5D6"><span class="tok" style="border-color:var(--sun-d);width:40px;height:40px;font-size:22px">⚠️</span><div><b>第 3 波：'+EVENTS[w.event].title.replace('人類活動事件：','')+'</b><small>'+EVENTS[w.event].tip+'</small></div></div>'; }).join('');

  app.innerHTML =
  '<div class="screen"><div class="wrap">'+
   '<div class="row-actions"><button class="btn small" id="back">← 回關卡</button></div>'+
   '<div><div style="font-weight:700;color:var(--leaf-d);font-size:13px;letter-spacing:.08em">第 '+L.id+' 關 · 戰前偵查</div><h1 style="font-size:clamp(26px,5vw,38px);margin-top:4px">'+L.name+'</h1><p class="hint" style="margin-top:6px;color:var(--ink2);line-height:1.7">'+L.intro+'</p></div>'+
   '<div class="prep-top">'+
     '<div class="panel"><h2>步驟 1：查看地形</h2><div class="terrain-map">'+tmap+'</div><p class="hint">從上到下 5 列，外來種從右邊進攻。</p></div>'+
     '<div class="panel"><h2>步驟 2：敵軍預告</h2><div class="enemy-list">'+elist+evs+'</div></div>'+
   '</div>'+
   '<div class="panel"><h2>步驟 3：挑選原生動物 <span class="counter" id="nCount"></span></h2><p class="hint">'+L.recText+'</p><div class="pick-grid" id="nGrid"></div></div>'+
   '<div class="panel"><h2>巡守員技能卡 <span class="counter" id="sCount"></span></h2><div class="pick-grid" id="sGrid"></div></div>'+
   '<div class="sticky-go"><div class="cov-row" id="covRow"></div><div class="sticky-actions"><button class="btn small" id="useRec">用建議牌組</button><button class="btn primary" id="go">開始守護 →</button></div></div>'+
  '</div></div>';
  window.scrollTo(0,0);
  var uniqTerr = L.rows.filter(function(t, i, a){ return a.indexOf(t) === i; });
  function draw(){
    var nG = document.getElementById('nGrid'), sG = document.getElementById('sGrid');
    nG.innerHTML = L.pool.map(function(k){ var N=NATIVES[k], on=deck.natives.indexOf(k)>=0;
      return '<button class="pick'+(on?' on':'')+'" data-k="'+k+'" aria-pressed="'+on+'">'+(on?'<span class="check">✓</span>':'')+
       '<div class="top">'+tok(N)+'<div><div class="nm">'+N.name+'</div><div class="cost">⚡'+N.cost+' · 冷卻 '+N.cd+' 秒</div></div></div>'+
       '<div class="terr">'+N.terr.map(chipT).join('')+'</div>'+
       '<div class="ds">【'+N.skill+'】'+N.desc+'</div></button>'; }).join('');
    sG.innerHTML = Object.keys(SKILLS).map(function(k){ var S=SKILLS[k], on=deck.skills.indexOf(k)>=0;
      return '<button class="pick'+(on?' on':'')+'" data-k="'+k+'" aria-pressed="'+on+'">'+(on?'<span class="check">✓</span>':'')+
       '<div class="top"><span class="tok" style="border-color:var(--sun-d)">'+S.emoji+'</span><div><div class="nm">'+S.name+'</div><div class="cost">⚡'+S.cost+' · 冷卻 '+S.cd+' 秒</div></div></div>'+
       '<div class="ds">'+S.desc+'</div></button>'; }).join('');
    var nc = document.getElementById('nCount'), sc = document.getElementById('sCount');
    nc.textContent = deck.natives.length+' / 6～8 張'; nc.classList.toggle('bad', deck.natives.length<6);
    sc.textContent = deck.skills.length+' / 2 張'; sc.classList.toggle('bad', deck.skills.length!==2);
    var cov = document.getElementById('covRow');
    if (cov) cov.innerHTML = '<span style="color:var(--ink2);font-weight:700">地形覆蓋：</span>' + uniqTerr.map(function(t){
      var cnt = deck.natives.filter(function(k){ return NATIVES[k].terr.indexOf(t) >= 0; }).length;
      return '<span class="cov '+(cnt?'ok':'miss')+'">'+TERR[t].ic+' '+TERR[t].name+(cnt?' '+cnt:' 缺')+'</span>';
    }).join('');
    document.getElementById('go').disabled = deck.natives.length<6 || deck.natives.length>8 || deck.skills.length!==2;
    nG.querySelectorAll('.pick').forEach(function(b){ b.onclick=function(){ var k=b.dataset.k, i=deck.natives.indexOf(k);
      if (i>=0) deck.natives.splice(i,1); else if (deck.natives.length<8) deck.natives.push(k); else { b.classList.add('shake'); SFX.play('warn'); setTimeout(function(){b.classList.remove('shake');},300); return; }
      SFX.play('tap'); draw(); }; });
    sG.querySelectorAll('.pick').forEach(function(b){ b.onclick=function(){ var k=b.dataset.k, i=deck.skills.indexOf(k);
      if (i>=0) deck.skills.splice(i,1); else { if (deck.skills.length>=2) deck.skills.shift(); deck.skills.push(k); }
      SFX.play('tap'); draw(); }; });
  }
  draw();
  document.getElementById('back').onclick = showHome;
  document.getElementById('useRec').onclick = function(){ deck.natives = L.rec.natives.slice(); deck.skills = L.rec.skills.slice(); draw(); };
  document.getElementById('go').onclick = function(){ startGame(L); };
}

/* =================== CODEX =================== */
function showCodex(tab){
  stopGame();
  document.body.style.overflow = ''; document.documentElement.classList.remove('lock');
  var natives = ['magpie','barbet','wuto','spoonbill','egret','leopard','turtle','snake','fish','frog','pangolin','macaque','owl','paradise','moltrechti','bear','mikado','salmon'];
  var invs = ['myna','robin','hwt','dog','iguana','slider','ant','snail','pleco','ibis','toad','bullfrog','snakehead','kaloula','skink','snapper','anole','brownfrog'];
  var list = tab==='native' ? natives : invs;
  var unlockLvl = {}; LEVELS.forEach(function(L){ L.unlock.forEach(function(k){ unlockLvl[k]=L.id; }); });
  var grid = list.map(function(k){
    var def = NATIVES[k]||ENEMIES[k], C = CODEX[k], open = save.codex.indexOf(k)>=0;
    return '<button class="entry'+(open?'':' locked')+'" data-k="'+k+'">'+tok(def, !NATIVES[k])+'<b>'+(open?def.name:'？？？')+'</b><small>'+(open?C.tag:'通過第 '+unlockLvl[k]+' 關解鎖')+'</small></button>';
  }).join('');
  app.innerHTML = '<div class="screen"><div class="wrap">'+
    '<div class="row-actions"><button class="btn small" id="back">← 回首頁</button></div>'+
    '<h1 style="font-size:clamp(26px,5vw,38px)">生態圖鑑</h1>'+
    '<p style="margin:0;color:var(--ink2);line-height:1.7">每通過一關，就會收錄該區域遇到的原生動物與外來種。已收錄 '+save.codex.length+' / '+Object.keys(CODEX).length+' 種。</p>'+
    '<div class="tabs"><button data-t="native" class="'+(tab==='native'?'on':'')+'">台灣原生種</button><button data-t="inv" class="'+(tab!=='native'?'on':'')+'">外來入侵種</button></div>'+
    '<div class="codex-grid">'+grid+'</div>'+
    '<div class="slogan">不棄養・不放生・不餵食</div>'+
  '</div></div>';
  document.getElementById('back').onclick = showHome;
  app.querySelectorAll('.tabs button').forEach(function(b){ b.onclick=function(){ showCodex(b.dataset.t); }; });
  app.querySelectorAll('.entry').forEach(function(b){ b.onclick=function(){ var k=b.dataset.k; if (save.codex.indexOf(k)<0) return; showEntry(k); }; });
}
function showEntry(k){
  var def = NATIVES[k]||ENEMIES[k], C = CODEX[k], inv = !NATIVES[k];
  var body = inv ?
    '<dl class="dl"><dt>原生地</dt><dd>'+C.origin+'</dd><dt>怎麼來的</dt><dd>'+C.how+'</dd><dt>造成的影響</dt><dd>'+C.harm+'</dd></dl>'+
    '<div class="real">牠們不是壞動物，只是被人帶到了不屬於牠們的地方。<b>不棄養、不放生、不餵食</b>，就能減少外來種問題。</div>' :
    '<dl class="dl"><dt>棲地</dt><dd>'+C.hab+'</dd><dt>遊戲技能</dt><dd>【'+def.skill+'】'+def.desc+'</dd></dl><div class="real">'+C.fact+'</div>';
  var link = C.sci ? '<p style="font-size:13px;color:var(--ink2)">想看真實照片？到 <a href="https://www.inaturalist.org/taxa/search?q='+encodeURIComponent(C.sci)+'" target="_blank" rel="noopener">iNaturalist</a> 查看大家拍到的 '+def.name+'。</p>' : '';
  openModal('<div style="display:flex;gap:14px;align-items:center">'+tok(def,inv).replace('class="tok','style="width:72px;height:72px;font-size:40px;flex:0 0 auto" class="tok')+
    '<div><h2>'+def.name+'</h2>'+(C.sci?'<div style="font-style:italic;color:var(--ink2);font-size:14px">'+C.sci+'</div>':'')+
    '<div class="tagline" style="margin-top:6px"><span class="tag'+(inv?' red':'')+'">'+C.tag+'</span></div></div></div>'+
    (inv?'<p>'+def.tip+'</p>':'')+body+link+'<button class="btn primary" id="mOk">關閉</button>');
  document.getElementById('mOk').onclick = closeModal;
}

/* =================== GAME =================== */
var G = null, rafId = 0, lastTs = 0, uid = 0;

function startGame(L, noTut){
  closeModal();
  window.scrollTo(0,0);
  document.documentElement.scrollTop = 0; document.body.scrollTop = 0;
  document.body.style.overflow = 'hidden'; document.documentElement.classList.add('lock');
  syncSafeArea();
  G = {
    L:L, t:0, energy:L.startEnergy||50, bio:100, meter:30, speed:1, paused:false, over:false,
    units:[], enemies:[], projs:[], drops:[],
    grid:[0,1,2,3,4].map(function(){ return [null,null,null,null,null,null,null,null,null]; }),
    wi:0, phase:'prep', timer:20, waveT:0, queue:[],
    cds:{}, cleanUntil:[0,0,0,0,0], rageUntil:0,
    sel:null, seen:{}, tipsShown:{}, cell:60, kills:0, ultTipShown:false,
    hand: deck.natives.slice(), skills: deck.skills.slice()
  };
  buildBattle();
  (L.indicators||[]).forEach(function(p){ placeUnit('wuto', p[0], p[1], true); });
  if (L.id===1 && !save.tutDone && !noTut) { G.tut = {step:0}; tutStep(); }
  else if (L.id===1) { tip('先把 🦜 五色鳥放在樹冠或林地、🦢 黑面琵鷺放在濕地，牠們會幫你賺能量！'); }
  else if (L.id===3) { tip('保護好 3 隻烏頭翁！白頭翁靠近時，點一下烏頭翁讓牠暫時遷徙。'); }
  else tip('外來種 20 秒後抵達，先部署生產型單位！');
  lastTs = performance.now();
  cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(loop);
}
function stopGame(){ cancelAnimationFrame(rafId); if (G && G.ro) G.ro.disconnect(); G = null; }

function buildBattle(){
  var L = G.L;
  var cells = '';
  for (var r=0;r<5;r++) for (var c=0;c<9;c++) cells += '<div class="cell '+L.rows[r]+((r+c)%2?' alt':'')+'" data-r="'+r+'" data-c="'+c+'"></div>';
  var handHtml = G.hand.map(function(k){ var N=NATIVES[k]; return '<div class="card" tabindex="0" role="button" title="長按看說明" aria-label="'+N.name+' 能量 '+N.cost+'，適合'+N.terr.map(function(t){return TERR[t].name;}).join('、')+'" data-card="n:'+k+'">'+tok(N)+'<span class="nm">'+N.name+'</span><span class="cs">⚡'+N.cost+'</span><span class="dots">'+terrDots(N.terr)+'</span><span class="cdv"></span><span class="cdt"></span></div>'; }).join('') +
    G.skills.map(function(k){ var S=SKILLS[k]; return '<div class="card skill" tabindex="0" role="button" aria-label="'+S.name+' 能量 '+S.cost+'" data-card="s:'+k+'"><span class="tok">'+S.emoji+'</span><span class="nm">'+S.name+'</span><span class="cs">⚡'+S.cost+'</span><span class="cdv"></span><span class="cdt"></span></div>'; }).join('') +
    '<div class="card tool" tabindex="0" role="button" aria-label="撤回動物，退還一半能量" data-card="t:retreat"><span class="tok">🧺</span><span class="nm">撤回</span><span class="cs" style="color:var(--ink2)">退一半</span></div>';
  app.innerHTML =
  '<div id="battle">'+
   '<div class="hud">'+
    '<div class="pill en"><span class="lab">生態能量</span><span class="energy" id="hEnergy">50</span></div>'+
    '<div class="pill bio"><span class="lab">生物多樣性</span><div class="bar"><i id="hBio" style="width:100%"></i><span class="m60"></span><span class="m90"></span></div><span class="val" id="hBioV">100%</span></div>'+
    '<div class="pill wave" id="pWave" role="button" tabindex="0"><span class="lab">'+L.region+'</span><span class="val" id="hWave">準備中</span></div>'+
    '<div class="pill meter"><span class="lab">人類影響</span><div class="bar"><i id="hMeter" style="width:30%"></i></div><button class="ult" id="ult" data-card="u:ult" aria-label="公民科學家移除團隊">🧑‍🔬 移除團隊</button></div>'+
    '<div class="ctrl"><button id="bMute" aria-label="音效開關">🔊</button><button id="bSpeed" aria-label="兩倍速">⏩</button><button id="bPause" aria-label="暫停">⏸</button></div>'+
   '</div>'+
   '<div class="tipbar" id="toast" role="status" aria-live="polite">'+IDLE_TIP+'</div>'+
   '<div class="board-area" id="area"><div class="board-wrap"><div class="core" id="core">🏞️ 核心棲地</div><div class="board" id="board"><div class="cells">'+cells+'</div></div></div>'+
   '<div class="banner" id="banner"></div></div>'+
   '<div class="rotate-tip">📱 把手機橫放，戰場會更大喔！</div>'+
   '<div class="hand" id="hand">'+handHtml+'</div>'+
  '</div>';
  var board = document.getElementById('board');
  for (var i=0;i<5;i++){
    var fx = document.createElement('div'); fx.className='rowfx'; fx.id='rowfx'+i; board.appendChild(fx);
    var lab = document.createElement('div'); lab.className='rowlab'; lab.textContent = TERR[L.rows[i]].ic+' '+TERR[L.rows[i]].name; lab.dataset.r=i; board.appendChild(lab);
  }
  syncSafeArea();
  syncMuteBtn();
  layout();
  if (window.ResizeObserver) { G.ro = new ResizeObserver(function(){ layout(); }); G.ro.observe(document.getElementById('area')); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  document.getElementById('bMute').onclick = function(){ SFX.toggle(); };
  document.getElementById('bPause').onclick = function(){ SFX.play('tap'); pauseMenu(); };
  document.getElementById('bSpeed').onclick = function(){ G.speed = G.speed===1?2:1; this.classList.toggle('on', G.speed===2); SFX.play('tap'); };
  var skipWave = function(){
    if (!G || G.over || G.paused || G.tut) return;
    if (G.phase !== 'prep' && G.phase !== 'break') return;
    var bonus = Math.min(40, Math.max(5, Math.round(G.timer * 2)));
    G.energy = Math.min(999, G.energy + bonus);
    tip('提前開戰！立即獲得 +' + bonus + '⚡ 準備能量。');
    startWave(G.phase === 'prep' ? 0 : G.wi + 1);
  };
  var pw = document.getElementById('pWave');
  pw.onclick = skipWave;
  pw.addEventListener('keydown', function(e){ if (e.key==='Enter'||e.key===' ') { e.preventDefault(); skipWave(); } });
  document.getElementById('battle').addEventListener('pointerdown', function(e){
    if (!G || !G.sel) return;
    if (e.target.closest('#board, #hand, #ult')) return;
    setSel(null);
  });
  document.querySelectorAll('#hand .card, #ult').forEach(bindCard);
  board.addEventListener('pointerup', onBoardTap);
}

function layout(){
  if (!G) return;
  var area = document.getElementById('area'); if (!area) return;
  var core = document.getElementById('core');
  var W = area.clientWidth - core.offsetWidth - 4, H = area.clientHeight - 4;
  var cell = Math.max(16, Math.floor(Math.min(W/9, H/5)));
  G.cell = cell;
  var board = document.getElementById('board');
  board.style.width = cell*9+'px'; board.style.height = cell*5+'px';
  document.documentElement.style.setProperty('--cell', cell+'px');
  for (var i=0;i<5;i++){ var fx=document.getElementById('rowfx'+i); fx.style.top=(i*cell)+'px'; fx.style.height=cell+'px'; }
  board.querySelectorAll('.rowlab').forEach(function(l){ l.style.top = (+l.dataset.r*cell+2)+'px'; });
  G.units.forEach(posUnit); G.enemies.forEach(posEnemy);
}

/* ---------- input ---------- */
var drag = null;
function cardInfo(id){
  var p = id.split(':'), type=p[0], k=p[1];
  if (type==='n') return {type:'n', k:k, def:NATIVES[k], cost:NATIVES[k].cost, cd:NATIVES[k].cd};
  if (type==='s') return {type:'s', k:k, def:SKILLS[k], cost:SKILLS[k].cost, cd:SKILLS[k].cd};
  if (type==='t') return {type:'t', k:k, cost:0, cd:0};
  return {type:'u', k:'ult', cost:0, cd:0};
}
function canUse(id, quiet){
  var ci = cardInfo(id);
  if (ci.type==='u') { if (G.meter<100) { if(!quiet) tip('人類影響計量表還沒集滿，多打倒一些外來種吧！'); return false; } return true; }
  if (ci.type==='t') return true;
  if ((G.cds[id]||0) > 0) { if(!quiet) tip(ci.def.name+' 還在冷卻中。'); return false; }
  if (G.energy < ci.cost) { if(!quiet) tip('生態能量不夠，需要 ⚡'+ci.cost+'。'); return false; }
  return true;
}
function bindCard(el){
  var id = el.dataset.card;
  el.addEventListener('pointerdown', function(e){
    if (!G || G.over) return;
    e.preventDefault();
    var oy = e.pointerType === 'touch' ? Math.min(44, Math.max(32, Math.round(G.cell * 0.72))) : 0;
    drag = {id:id, el:el, x0:e.clientX, y0:e.clientY, oy:oy, moving:false, ghost:null, pid:e.pointerId};
    try { el.setPointerCapture(e.pointerId); } catch(err) {}
    if (id[0]==='n' || id[0]==='s') {
      el.classList.add('press');
      drag.lp = setTimeout(function(){ if (drag && drag.el===el && !drag.moving) { drag.long = true; el.classList.remove('press'); showCardInfo(id); } }, 550);
    }
  });
  el.addEventListener('contextmenu', function(e){ e.preventDefault(); if (id[0]==='n'||id[0]==='s') { if (drag && drag.el===el) { clearTimeout(drag.lp); drag.long = true; } if (modal.hidden) showCardInfo(id); } });
  el.addEventListener('pointermove', function(e){
    if (!drag || drag.el!==el) return;
    if (drag.long) return;
    if (!drag.moving && Math.hypot(e.clientX-drag.x0, e.clientY-drag.y0) > 8) {
      clearTimeout(drag.lp); el.classList.remove('press');
      if (!canUse(id)) { shake(el); SFX.play('warn'); drag=null; return; }
      drag.moving = true; setSel(null); document.body.classList.add('dragging');
      var g = document.createElement('div'); g.className='ghost tok'+(id[0]==='n'?'':' inv');
      var ci = cardInfo(id);
      g.innerHTML = ci.type==='n' ? '<span class="'+(ci.def.fx||'')+'">'+ci.def.emoji+'</span>' : (ci.type==='s'? ci.def.emoji : ci.type==='t' ? '🧺' : '🧑‍🔬');
      if (id[0]!=='n') g.style.borderColor = 'var(--sun-d)';
      document.body.appendChild(g); drag.ghost = g;
    }
    if (drag.moving) {
      var ty = e.clientY - drag.oy;
      drag.ghost.style.left = e.clientX+'px'; drag.ghost.style.top = ty+'px';
      var rc = cellAt(e.clientX, ty);
      highlight(id, rc);
    }
  });
  function end(e){
    if (!drag || drag.el!==el) return;
    var d = drag; drag = null;
    clearTimeout(d.lp); el.classList.remove('press'); document.body.classList.remove('dragging');
    if (d.long) return;
    if (d.ghost) d.ghost.remove();
    if (d.moving) {
      var rc = cellAt(e.clientX, e.clientY - d.oy);
      clearHL();
      if (rc && e.type==='pointerup') useCard(id, rc[0], rc[1]);
    } else if (e.type==='pointerup') {
      if (G.sel===id) { setSel(null); SFX.play('tap'); }
      else if (canUse(id)) { setSel(id); SFX.play('tap'); }
      else { shake(el); SFX.play('warn'); }
    }
  }
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('keydown', function(e){ if (e.key==='Enter'||e.key===' ') { e.preventDefault(); if (G.sel===id) setSel(null); else if (canUse(id)) setSel(id); } });
}
/* 第 1 關新手教學：一步一步帶著做，只出現一次 */
function tutStep(){
  if (!G || !G.tut) return;
  var T = G.tut, has = function(k){ return G.hand.indexOf(k)>=0; }, placed = function(k){ return G.units.some(function(u){ return u.k===k; }); };
  if (T.step===1 && (placed('barbet') || !has('barbet'))) T.step = 2;
  if (T.step===2 && (placed('spoonbill') || !has('spoonbill'))) T.step = 3;
  if (T.step===3 && T.sawInfo) T.step = 4;
  var area = document.getElementById('area'); if (!area) return;
  var box = document.getElementById('tut');
  if (!box) { box = document.createElement('div'); box.id='tut'; box.className='tut'; box.setAttribute('role','status'); area.appendChild(box); }
  document.querySelectorAll('#hand .pulse').forEach(function(c){ c.classList.remove('pulse'); });
  var pulse = function(id){ var c = document.querySelector('#hand [data-card="'+id+'"]'); if (c) { c.classList.add('pulse'); c.scrollIntoView({block:'nearest', inline:'nearest'}); } };
  var msgs = [
    '👋 歡迎來到巡守站！下面是你的<b>原生動物卡牌</b>。每張卡上的小圖示是牠適合的地形：<b>🌳 樹冠　🌲 林地　🌾 農田　💧 濕地</b>。',
    '第 1 步：按住 <b>🦜 五色鳥</b>，拖到發出<b>亮綠色</b>的格子放開。<b>紅色</b>格子是不適合的地形，戰力會減半！',
    '第 2 步：能量每秒都會增加，五色鳥也會幫你賺。等能量到 ⚡50，把 <b>🦢 黑面琵鷺</b>拖到最下面的 <b>💧 濕地</b>。',
    '第 3 步：<b>長按</b>任何一張卡牌（電腦可以按右鍵），就能看牠的技能、擅長對付誰、要小心誰。試試長按 <b>🐦 台灣藍鵲</b>！',
    '準備好了！外來種會從<b>右邊</b>一路往左走，別讓牠們走進左邊的 🏞️ 核心棲地。打倒牠們，守住生物多樣性！'
  ];
  var btn = T.step===0 ? '<button id="tutNext">下一步</button>' : T.step===3 ? '<button id="tutNext" class="skip">跳過這步</button>' : T.step===4 ? '<button id="tutNext">開始守護！</button>' : '';
  box.classList.toggle('top', T.step===2);
  box.innerHTML = msgs[T.step]+'<div class="tut-row"><small>新手教學 '+(T.step+1)+' / 5</small><span><button id="tutSkip" class="skip">略過教學</button>'+btn+'</span></div>';
  if (T.step===1) pulse('n:barbet');
  if (T.step===2) pulse('n:spoonbill');
  if (T.step===3) pulse(has('magpie') ? 'n:magpie' : 'n:'+G.hand[0]);
  var nx = document.getElementById('tutNext');
  if (nx) nx.onclick = function(){ if (T.step===4) return tutEnd(); T.step++; tutStep(); };
  document.getElementById('tutSkip').onclick = tutEnd;
}
function tutEnd(){
  if (!G || !G.tut) return;
  G.tut = null; save.tutDone = true; persist();
  var box = document.getElementById('tut'); if (box) box.remove();
  document.querySelectorAll('#hand .pulse').forEach(function(c){ c.classList.remove('pulse'); });
  G.timer = 20; tip('外來種 20 秒後抵達！記得多放幾隻會攻擊的動物。');
}

/* 長按卡牌：地形、技能、剋誰、怕誰 */
var ROLE = {
  barbet:{role:'賺能量', good:[]}, spoonbill:{role:'賺能量', good:[]},
  magpie:{role:'遠程射手', good:['myna','robin','hwt','anole']},
  egret:{role:'遠程射手', good:['snail','slider','bullfrog','toad']},
  leopard:{role:'近戰刺客', good:['myna','iguana','skink']},
  turtle:{role:'擋路牆', good:['slider','snapper','snakehead']},
  snake:{role:'近戰坦克', good:['ant','skink','bullfrog']},
  fish:{role:'輔助：攻擊加成', good:[]},
  frog:{role:'緩速射手', good:['slider','snapper','iguana']},
  pangolin:{role:'近戰坦克', good:['ant','anole','skink']},
  macaque:{role:'快速射手', good:['anole','myna','hwt','ant']},
  owl:{role:'狙擊手', good:['kaloula','toad','snapper']},
  mikado:{role:'輔助：回血', good:[]},
  moltrechti:{role:'緩速射手', good:['dog','iguana','robin']},
  paradise:{role:'輔助：減傷', good:[]},
  salmon:{role:'輔助：整列攻擊加成', good:[]},
  bear:{role:'超級坦克', good:['dog','iguana','skink']}
};
var EXTRA_THREAT = {
  barbet:['myna'], spoonbill:['ibis','snail','pleco'], egret:['ibis'], leopard:['toad'], snake:['toad'],
  bear:['toad'], pangolin:['toad'], frog:['snail','pleco'], moltrechti:['snail','pleco'],
  fish:['snail','pleco'], paradise:['snail','pleco'], salmon:['snail','pleco']
};
function threatsOf(k){
  var out = (EXTRA_THREAT[k]||[]).slice();
  Object.keys(ENEMIES).forEach(function(ek){ var E=ENEMIES[ek]; if (((E.vs&&E.vs[k]) || (E.eats&&E.eats.indexOf(k)>=0)) && out.indexOf(ek)<0) out.push(ek); });
  return out;
}
function whoList(keys, bad){
  if (!keys.length) return '';
  return '<div class="who'+(bad?' bad':'')+'">'+keys.map(function(k){ return '<span>'+tok(ENEMIES[k], true)+ENEMIES[k].name+'</span>'; }).join('')+'</div>';
}
function showCardInfo(id){
  if (!G || G.over) return;
  var ci = cardInfo(id), wasPaused = G.paused;
  G.paused = true; if (G.tut) G.tut.sawInfo = true;
  var html;
  if (ci.type==='n') {
    var N = ci.def, R = ROLE[ci.k] || {role:'', good:[]}, th = threatsOf(ci.k);
    var here = G.L.rows.filter(function(t,i,a){ return a.indexOf(t)===i; });
    var okHere = here.filter(function(t){ return N.terr.indexOf(t)>=0; });
    html = '<div class="info-card"><div style="display:flex;gap:12px;align-items:center">'+tok(N).replace('class="tok','style="width:60px;height:60px;font-size:34px;flex:0 0 auto" class="tok')+
      '<div><h2 style="margin:0">'+N.name+'</h2><div style="color:var(--ink2);font-size:14px">'+R.role+' · ⚡'+N.cost+' · 冷卻 '+N.cd+' 秒 · 生命 '+N.hp+'</div></div></div>'+
      '<h3>適合的地形</h3><div class="terrs">'+N.terr.map(chipT).join('')+'</div>'+
      '<p style="margin:0;font-size:14px;color:var(--ink2)">'+(okHere.length ? '這一關可以放在：'+okHere.map(function(t){return TERR[t].ic+TERR[t].name;}).join('、')+'。' : '這一關沒有適合牠的地形，放哪裡都只有一半戰力。')+'放錯地形戰力減半。</p>'+
      '<h3>技能【'+N.skill+'】</h3><p style="margin:2px 0 6px">'+N.desc+'</p>'+
      (R.good.length ? '<h3>👍 擅長對付</h3>'+whoList(R.good) : '')+
      (th.length ? '<h3>⚠️ 要小心</h3>'+whoList(th, true) : '')+
      '</div>';
  } else {
    var S = ci.def;
    html = '<div class="info-card"><h2>'+S.emoji+' '+S.name+'</h2><p>⚡'+S.cost+' · 冷卻 '+S.cd+' 秒</p><p>'+S.desc+'</p><p style="color:var(--ink2);font-size:14px">'+(S.target==='row'?'拖到任何一列就會作用在整列。':'拖到外來種所在的格子上。')+'</p></div>';
  }
  var resume = function(){ if (G) { G.paused = wasPaused; lastTs = performance.now(); if (G.tut) tutStep(); } };
  openModal(html+'<button class="btn primary" id="mOk">知道了</button>', { onClose: resume });
  document.getElementById('mOk').onclick = function(){ closeModal(true); };
}
var STATUS_DESC = {
  occupied:['bad','🏠 樹洞被白尾八哥搶佔，暫停產出能量'],
  sleep:['bad','💤 水質受污染或被搶食，暫停工作'],
  helper:['good','💞 巢邊幫手：相鄰藍鵲加成，攻擊力 ×2'],
  buff:['good','✨ 獲得夥伴光環，攻擊力提升'],
  robin:['bad','🎵 被白腰鵲鴝干擾，攻速變慢'],
  off:['bad','⚠️ 不適合這個地形，戰力減半'],
  heal:['good','💚 正在幫周圍夥伴回血'],
  sick:['bad','🤢 水質受污染，正在持續掉血']
};
function showBoardEntityInfo(kind, ent){
  if (!G || G.over) return;
  var wasPaused = G.paused;
  G.paused = true;
  var resume = function(){ if (G) { G.paused = wasPaused; lastTs = performance.now(); } };
  var html = '';
  if (kind === 'unit') {
    var N = NATIVES[ent.k], R = ROLE[ent.k] || {role:''};
    var on = N.terr.indexOf(G.L.rows[ent.r]) >= 0;
    var chips = [];
    chips.push('<span class="status-chip '+(on?'good':'bad')+'">'+(on?'✓ 適合此地形':'⚠️ 非適合地形（戰力減半）')+'</span>');
    if (ent.state && STATUS_DESC[ent.state]) chips.push('<span class="status-chip '+STATUS_DESC[ent.state][0]+'">'+STATUS_DESC[ent.state][1]+'</span>');
    if (ent.healT > G.t) chips.push('<span class="status-chip good">💚 正在回復生命</span>');
    if (G.guarded && G.guarded(ent)) chips.push('<span class="status-chip good">🛡️ 泡泡護盾：受傷 −30%</span>');
    var refund = Math.floor(N.cost / 2);
    html = '<div class="info-card"><div style="display:flex;gap:12px;align-items:center">'+tok(N).replace('class="tok','style="width:60px;height:60px;font-size:34px;flex:0 0 auto" class="tok')+
      '<div><h2 style="margin:0">'+N.name+'</h2><div style="color:var(--ink2);font-size:14px">'+R.role+' · 生命 '+Math.ceil(ent.hp)+' / '+ent.max+'</div></div></div>'+
      '<div class="status-list">'+chips.join('')+'</div>'+
      '<h3>技能【'+N.skill+'】</h3><p style="margin:2px 0 6px">'+N.desc+'</p></div>'+
      '<div class="row-actions"><button class="btn primary" id="mOk">繼續守護</button>'+
      (ent.k!=='wuto' ? '<button class="btn" id="mRet">🧺 撤回（退 ⚡'+refund+'）</button>' : '')+'</div>';
    openModal(html, { onClose: resume });
    document.getElementById('mOk').onclick = function(){ closeModal(true); };
    var ret = document.getElementById('mRet');
    if (ret) ret.onclick = function(){
      closeModal();
      if (G && G.grid[ent.r][ent.c] === ent) {
        G.energy += refund;
        floatText(ent.c+.5, ent.r, '+'+refund+'⚡', 'var(--sun-d)');
        SFX.play('coin');
        removeUnit(ent);
      }
      resume();
    };
    return;
  }
  var E = ENEMIES[ent.k];
  var echips = ['<span class="status-chip bad">突破扣 '+E.breach+'% 生物多樣性</span>'];
  if (ent.burrowed) echips.push('<span class="status-chip">🕳️ 鑽土躲避攻擊中</span>');
  if (ent.stun > G.t) echips.push('<span class="status-chip good">💫 暈眩中（剩 '+Math.ceil(ent.stun-G.t)+' 秒）</span>');
  if (ent.slow > G.t) echips.push('<span class="status-chip good">🫧 緩速中</span>');
  if (ent.mark > G.t) echips.push('<span class="status-chip good">🎯 領角鴞標記（受傷 +30%）</span>');
  if (ent.k==='dog' && G.t < G.rageUntil) echips.push('<span class="status-chip bad">🔥 狂暴加速中</span>');
  html = '<div class="info-card"><div style="display:flex;gap:12px;align-items:center">'+tok(E, true).replace('class="tok','style="width:60px;height:60px;font-size:34px;flex:0 0 auto" class="tok')+
    '<div><h2 style="margin:0">'+E.name+'</h2><div style="color:var(--ink2);font-size:14px">外來入侵種 · 生命 '+Math.ceil(ent.hp)+' / '+ent.max+'</div></div></div>'+
    '<div class="status-list">'+echips.join('')+'</div>'+
    '<div class="warn" style="font-weight:500">💡 '+E.tip+'</div></div>'+
    '<button class="btn primary" id="mOk">繼續守護</button>';
  openModal(html, { onClose: resume });
  document.getElementById('mOk').onclick = function(){ closeModal(true); };
}
function shake(el){ el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
function setSel(id){
  G.sel = id;
  document.querySelectorAll('#hand .card, #ult').forEach(function(c){ c.classList.toggle('sel', c.dataset.card===id); });
  clearHL();
  if (id) highlight(id, null);
}
function cellAt(x,y){
  var b = document.getElementById('board').getBoundingClientRect();
  if (x<b.left||x>=b.right||y<b.top||y>=b.bottom) return null;
  return [Math.floor((y-b.top)/G.cell), Math.floor((x-b.left)/G.cell)];
}
function clearHL(){ document.querySelectorAll('.cell.ok,.cell.meh,.cell.tgt,.cell.hot').forEach(function(c){ c.classList.remove('ok','meh','tgt','hot'); }); }
function cellEl(r,c){ return document.querySelector('.cell[data-r="'+r+'"][data-c="'+c+'"]'); }
function highlight(id, rc){
  clearHL();
  var ci = cardInfo(id), L = G.L;
  if (ci.type==='n') {
    for (var r=0;r<5;r++) for (var c=0;c<9;c++) if (!G.grid[r][c]) cellEl(r,c).classList.add(ci.def.terr.indexOf(L.rows[r])>=0?'ok':'meh');
    if (rc && !G.grid[rc[0]][rc[1]]) cellEl(rc[0],rc[1]).classList.add('hot');
    return;
  }
  if (ci.type==='t') {
    for (var r2=0;r2<5;r2++) for (var c2=0;c2<9;c2++) if (G.grid[r2][c2] && G.grid[r2][c2].k!=='wuto') cellEl(r2,c2).classList.add('tgt');
    if (rc && G.grid[rc[0]][rc[1]] && G.grid[rc[0]][rc[1]].k!=='wuto') cellEl(rc[0],rc[1]).classList.add('hot');
    return;
  }
  if (ci.type==='s' && ci.k==='trap') {
    G.enemies.forEach(function(e){
      var ec = Math.max(0, Math.min(8, Math.floor(e.x)));
      if (cellEl(e.r, ec)) cellEl(e.r, ec).classList.add('tgt');
    });
    if (rc && cellEl(rc[0], rc[1])) { cellEl(rc[0], rc[1]).classList.add('tgt'); cellEl(rc[0], rc[1]).classList.add('hot'); }
    return;
  }
  if (ci.type==='u') {
    if (rc) {
      for (var dr=-1;dr<=1;dr++) for (var dc=-1;dc<=1;dc++) {
        var rr=rc[0]+dr, cc=rc[1]+dc;
        if (rr>=0&&rr<5&&cc>=0&&cc<9) cellEl(rr,cc).classList.add('tgt');
      }
      cellEl(rc[0], rc[1]).classList.add('hot');
    } else {
      G.enemies.forEach(function(e){
        var ec = Math.max(0, Math.min(8, Math.floor(e.x)));
        if (cellEl(e.r, ec)) cellEl(e.r, ec).classList.add('tgt');
      });
    }
    return;
  }
  if (rc) {
    for (var c3=0;c3<9;c3++) cellEl(rc[0], c3).classList.add('tgt');
  } else {
    var rows = [];
    if (ci.k==='clean') { for (var r3=0;r3<5;r3++) if (G.polluted && G.polluted[r3]) rows.push(r3); }
    else { G.enemies.forEach(function(e){ if (rows.indexOf(e.r)<0) rows.push(e.r); }); }
    if (!rows.length) rows = [0,1,2,3,4];
    rows.forEach(function(r4){ for (var c4=0;c4<9;c4++) cellEl(r4, c4).classList.add('tgt'); });
  }
}
function onBoardTap(e){
  if (!G || G.over || drag || e.button === 2) return;
  var rc = cellAt(e.clientX, e.clientY); if (!rc) return;
  if (G.sel) { var ok = useCard(G.sel, rc[0], rc[1]); if (ok) setSel(null); return; }
  var u = G.grid[rc[0]][rc[1]];
  if (u && u.k==='wuto') { migrate(u); return; }
  var b = document.getElementById('board').getBoundingClientRect();
  var gx = (e.clientX - b.left) / G.cell;
  var hitE = null, bd = 0.65;
  G.enemies.forEach(function(en){ var d = Math.abs(en.x - gx); if (en.r === rc[0] && d < bd) { bd = d; hitE = en; } });
  if (hitE) { SFX.play('tap'); showBoardEntityInfo('enemy', hitE); return; }
  if (u) { SFX.play('tap'); showBoardEntityInfo('unit', u); }
}
document.addEventListener('pointermove', function(e){ if (G && G.sel && !drag && e.pointerType==='mouse') { var rc = cellAt(e.clientX,e.clientY); if (G.sel[0]!=='n') highlight(G.sel, rc); else { highlight(G.sel, rc); } } });

function useCard(id, r, c){
  if (!canUse(id)) { SFX.play('warn'); return false; }
  var ci = cardInfo(id);
  if (ci.type==='n') {
    if (G.grid[r][c]) { tip('這一格已經有動物了。'); SFX.play('warn'); return false; }
    G.energy -= ci.cost; G.cds[id] = ci.cd;
    placeUnit(ci.k, r, c);
    if (ci.def.terr.indexOf(G.L.rows[r])<0) {
      SFX.play('warn');
      tip(ci.def.name+' 不適合「'+TERR[G.L.rows[r]].name+'」，戰力只剩一半！下次放到'+ci.def.terr.map(function(t){return TERR[t].name;}).join('或')+'。');
    } else SFX.play('place');
    return true;
  }
  if (ci.type==='t') {
    var u = G.grid[r][c];
    if (!u) { tip('點一隻你部署的動物來撤回。'); SFX.play('warn'); return false; }
    if (u.k==='wuto') { tip('烏頭翁不能撤回，點牠可以暫時遷徙。'); SFX.play('warn'); return false; }
    var refund = Math.floor(NATIVES[u.k].cost/2); G.energy += refund;
    floatText(c+.5, r, '+'+refund+'⚡', 'var(--sun-d)');
    SFX.play('coin');
    removeUnit(u); return true;
  }
  if (ci.type==='u') {
    var n=0;
    G.enemies.slice().forEach(function(e){ if (Math.abs(e.r-r)<=1 && Math.abs(e.x-(c+.5))<=1.6) { killEnemy(e, true); n++; } });
    G.meter = 20;
    var net = document.createElement('div'); net.className='net';
    var r0=Math.max(0,r-1), r1=Math.min(4,r+1), c0=Math.max(0,c-1), c1=Math.min(8,c+1);
    net.style.cssText='left:'+(c0*G.cell)+'px;top:'+(r0*G.cell)+'px;width:'+((c1-c0+1)*G.cell)+'px;height:'+((r1-r0+1)*G.cell)+'px';
    document.getElementById('board').appendChild(net); setTimeout(function(){ net.remove(); }, 1000);
    floatText(c+.5, r, n? '移除 '+n+' 隻！' : '這裡沒有外來種', 'var(--leaf-d)');
    SFX.play('skill');
    return true;
  }
  var S = SKILLS[ci.k];
  if (ci.k==='trap') {
    var best=null, bd=9;
    G.enemies.forEach(function(e){ var d=Math.abs(e.x-(c+.5)); if (e.r===r && d<0.9 && d<bd) { bd=d; best=e; } });
    if (!best) { tip('陷阱籠要放在外來種所在的格子上。'); SFX.play('warn'); return false; }
    G.energy -= S.cost; G.cds[id]=S.cd;
    killEnemy(best, true); floatText(c+.5, r, '捕捉！', 'var(--leaf-d)');
    SFX.play('skill');
    return true;
  }
  G.energy -= S.cost; G.cds[id]=S.cd;
  SFX.play('skill');
  var fl = document.createElement('div'); fl.className='rowflash';
  fl.style.cssText='top:'+(r*G.cell)+'px;height:'+G.cell+'px;background:'+(ci.k==='clean'?'rgba(127,203,234,.8)':'rgba(255,236,140,.85)');
  document.getElementById('board').appendChild(fl); setTimeout(function(){ fl.remove(); }, 900);
  if (ci.k==='clean') {
    G.cleanUntil[r] = G.t + 20;
    G.enemies.slice().forEach(function(e){ if (e.r===r && ENEMIES[e.k].pollute) killEnemy(e, true); });
    floatText(4.5, r, '水質恢復清澈！', 'var(--sea)');
  } else {
    G.enemies.forEach(function(e){ if (e.r===r) e.stun = G.t + 4; });
    floatText(4.5, r, '暈眩 4 秒！', 'var(--sun-d)');
  }
  return true;
}

function migrate(u){
  if (u.hybrid) { tip('這隻已經被同化成雜頭翁了。'); SFX.play('warn'); return; }
  if (u.migCd > G.t) { tip('烏頭翁還在休息，'+Math.ceil(u.migCd-G.t)+' 秒後才能再遷徙。'); SFX.play('warn'); return; }
  u.hiddenUntil = G.t + 6; u.migCd = G.t + 15;
  SFX.play('skill');
  floatText(u.c+.5, u.r, '暫時遷徙！', 'var(--sea)');
}

/* ---------- entities ---------- */
function placeUnit(k, r, c, preset){
  var N = NATIVES[k];
  var u = {id:++uid, k:k, r:r, c:c, hp:N.hp, max:N.hp, timer:0, hybridT:0, hiddenUntil:0, migCd:0};
  var el = document.createElement('div'); el.className='ent unit'+(k==='wuto'?' indicator':'');
  el.innerHTML = '<div class="hp"><i></i></div><span class="tok"><span class="'+(N.fx||'')+'">'+N.emoji+'</span></span><span class="badge"></span><span class="nm">'+N.name+'</span>'+(k==='wuto'?'<span class="ring"></span>':'');
  u.el = el; u.hpEl = el.querySelector('.hp i'); u.badge = el.querySelector('.badge'); u.ring = el.querySelector('.ring');
  document.getElementById('board').appendChild(el);
  G.units.push(u); G.grid[r][c] = u; posUnit(u);
  if (!preset && G.tut) setTimeout(tutStep, 0);
  if (!preset && k==='magpie' && G.L.id===1 && !G.tipsShown.helper) { G.tipsShown.helper=1; setTimeout(function(){ tip('小提示：兩隻藍鵲上下或左右相鄰，會觸發【巢邊幫手】，攻擊力翻倍！'); }, 1500); }
  return u;
}
function posUnit(u){ u.el.style.transform = 'translate('+(u.c*G.cell)+'px,'+(u.r*G.cell)+'px)'; }
function removeUnit(u){ u.el.remove(); G.units.splice(G.units.indexOf(u),1); if (G.grid[u.r][u.c]===u) G.grid[u.r][u.c]=null; }

function spawnEnemy(k, r, x, opts){
  var E = ENEMIES[k];
  if (r==null) r = pickRow(E);
  var em = Array.isArray(E.emoji) ? E.emoji[Math.floor(Math.random()*E.emoji.length)] : E.emoji;
  var e = {id:++uid, k:k, r:r, x:x==null?9.4:x, hp:E.hp, max:E.hp, born:G.t, cloned: !!(opts&&opts.child), stun:0, slow:0, flash:0};
  var el = document.createElement('div'); el.className='ent enemy';
  el.innerHTML = '<div class="hp"><i></i></div><span class="tok inv"><span class="'+(E.fx||'')+'">'+em+'</span></span><span class="badge"></span><span class="nm">'+E.name+'</span>';
  e.el = el; e.hpEl = el.querySelector('.hp i'); e.badge = el.querySelector('.badge');
  document.getElementById('board').appendChild(el);
  G.enemies.push(e); posEnemy(e);
  if (!G.seen[k]) { G.seen[k]=1; tip('⚠️ '+E.tip); }
  return e;
}
function pickRow(E){
  var rows = []; G.L.rows.forEach(function(t,i){ if (E.terr.indexOf(t)>=0) rows.push(i); });
  if (!rows.length) rows = [0,1,2,3,4];
  return rows[Math.floor(Math.random()*rows.length)];
}
function posEnemy(e){ e.el.style.transform = 'translate('+((e.x-.5)*G.cell)+'px,'+(e.r*G.cell)+'px)'; }
function killEnemy(e, removed){
  var i = G.enemies.indexOf(e); if (i<0) return;
  G.enemies.splice(i,1); e.el.remove();
  G.kills++;
  var wasReady = G.meter >= 100;
  G.meter = Math.min(100, G.meter + (e.k==='ant'?2:6));
  if (!wasReady && G.meter>=100) {
    SFX.play('ultReady');
    if (!G.ultTipShown) { G.ultTipShown=true; tip('計量表轉綠了！把右上角的「移除團隊」拖到外來種最多的地方！'); }
  } else if (!removed) SFX.play('kill');
  if (!removed) floatText(e.x, e.r, '驅離！', 'var(--leaf-d)');
}
function damageEnemy(e, d){
  if (e.mark > G.t) d *= 1.3;
  e.hp -= d; e.flash = G.t + .12;
  if (e.hp<=0) killEnemy(e);
}

function floatText(x, r, txt, color){
  var b = document.getElementById('board'); if (!b) return;
  var f = document.createElement('div'); f.className='float'; f.textContent = txt; f.style.color = color||'var(--ink)';
  f.style.left = (x*G.cell)+'px'; f.style.top = (r*G.cell + G.cell*.1)+'px';
  b.appendChild(f); setTimeout(function(){ f.remove(); }, 1000);
}

var IDLE_TIP = '💡 把卡牌拖到格子上部署；放在適合的地形，戰力才是滿的。';
var toastQ = [], toastBusy = false;
function tip(msg){
  if (toastQ.indexOf(msg)>=0) return;
  toastQ.push(msg); if (!toastBusy) nextToast();
}
function nextToast(){
  var t = document.getElementById('toast');
  if (!t || !toastQ.length) { toastBusy=false; if (t) { t.textContent = IDLE_TIP; t.classList.remove('on'); } return; }
  toastBusy = true; t.textContent = toastQ.shift(); t.classList.add('on');
  setTimeout(nextToast, 3800);
}
function banner(txt){
  var b = document.getElementById('banner'); if (!b) return;
  b.innerHTML = '<span>'+esc(txt)+'</span>';
  setTimeout(function(){ if (b) b.innerHTML=''; }, 2000);
}

/* ---------- waves ---------- */
function startWave(i){
  var W = G.L.waves[i];
  G.wi = i; G.phase='wave'; G.waveT = 0;
  var items = [];
  W.list.forEach(function(p){ for (var n=0;n<p[1];n++) items.push(p[0]); });
  for (var s=items.length-1;s>0;s--){ var j=Math.floor(Math.random()*(s+1)); var tmp=items[s]; items[s]=items[j]; items[j]=tmp; }
  var gap = (W.dur-4)/Math.max(1,items.length);
  G.queue = items.map(function(k,idx){ return {at: 2 + idx*gap + Math.random()*gap*.4, k:k}; });
  banner('第 '+(i+1)+' 波入侵！');
  SFX.play('wave');
  if (W.event) {
    var ev = EVENTS[W.event];
    G.meter = Math.max(0, G.meter-30);
    if (W.event==='feed') G.rageUntil = G.t + 20 + 2;
    if (W.event==='release') {
      W.drop.forEach(function(p){ for (var n=0;n<p[1];n++){
        var E = ENEMIES[p[0]], r = pickRow(E), c = 3 + Math.floor(Math.random()*3);
        var el = document.createElement('div'); el.className='drop'; el.textContent='⚠️';
        el.style.cssText='left:'+(c*G.cell)+'px;top:'+(r*G.cell)+'px;width:'+G.cell+'px;height:'+G.cell+'px';
        document.getElementById('board').appendChild(el);
        G.drops.push({k:p[0], r:r, c:c, at:G.t+3, el:el});
      }});
    }
    G.paused = true;
    var resumeEv = function(){ if (G) { G.paused=false; lastTs=performance.now(); } };
    openModal('<div style="font-size:40px">⚠️</div><h2>'+ev.title+'</h2><p>'+ev.body+'</p><div class="warn">'+ev.tip+'</div><div class="real">'+ev.real+'</div><p style="font-size:13px;color:var(--ink2)">人類影響計量表 −30，偏向紅色。</p><button class="btn primary" id="mOk">我知道了，繼續守護！</button>', { onClose: resumeEv });
    document.getElementById('mOk').onclick = function(){ closeModal(true); };
  }
}

/* ---------- main loop ---------- */
function loop(ts){
  if (!G) return;
  var dt = Math.min(0.05, (ts-lastTs)/1000); lastTs = ts;
  if (!G.paused && !G.over) {
    var steps = G.speed;
    for (var s=0;s<steps && !G.over;s++) update(dt);
    render();
  }
  rafId = requestAnimationFrame(loop);
}

function update(dt){
  var L = G.L;
  G.t += dt;
  G.energy = Math.min(999, G.energy + 2*dt);
  var anyPleco = G.enemies.some(function(e){ return ENEMIES[e.k].eggs; });
  for (var id in G.cds) if (G.cds[id]>0) G.cds[id] = Math.max(0, G.cds[id] - dt/(anyPleco?1.3:1));

  if (G.tut && G.phase==='prep') G.timer = 20;
  // waves
  if (G.phase==='prep' || G.phase==='break') {
    G.timer -= dt;
    if (G.timer<=0) startWave(G.phase==='prep' ? 0 : G.wi+1);
  } else if (G.phase==='wave') {
    G.waveT += dt;
    while (G.queue.length && G.queue[0].at <= G.waveT) {
      var q = G.queue.shift(); G.queue.sort(function(a,b){return a.at-b.at;});
      var E = ENEMIES[q.k];
      if (E.group) { var r = pickRow(E); for (var g=0; g<E.group; g++) spawnEnemy(q.k, r, 9.4 + g*0.35); }
      else spawnEnemy(q.k);
    }
    if (!G.queue.length && !G.enemies.length && !G.drops.length) {
      if (G.wi >= L.waves.length-1) { endGame(true); return; }
      G.phase='break'; G.timer=10; banner('第 '+(G.wi+1)+' 波擋下來了！');
    }
  }
  // airdrops
  G.drops = G.drops.filter(function(d){ if (G.t>=d.at) { d.el.remove(); spawnEnemy(d.k, d.r, d.c+.95); return false; } return true; });

  // row states
  var polluted=[], hungry=[];
  for (var r=0;r<5;r++){ polluted[r]=false; hungry[r]=false; }
  G.enemies.forEach(function(e){ var E=ENEMIES[e.k]; if (E.pollute && G.t>=G.cleanUntil[e.r]) polluted[e.r]=true; });
  function guarded(u){ return G.units.some(function(f){ return f.k==='paradise' && f!==u && !polluted[f.r] && Math.abs(f.r-u.r)<=1 && Math.abs(f.c-u.c)<=1; }); }
  function salmonRow(r){ return !polluted[r] && G.units.some(function(f){ return f.k==='salmon' && f.r===r; }); }
  G.guarded = guarded;
  function hungryAt(u){ return G.enemies.some(function(e){ return ENEMIES[e.k].hunger && e.r===u.r && Math.abs(e.x-(u.c+.5))<=2; }); }
  G.polluted = polluted;
  var rage = G.t < G.rageUntil;

  // enemies blocking info (reset)
  G.units.forEach(function(u){ u.occupied=false; });

  // enemies
  G.enemies.slice().forEach(function(e){
    if (G.enemies.indexOf(e)<0) return;
    var E = ENEMIES[e.k];
    var rmul = (rage && e.k==='dog') ? 1.6 : 1;
    if (E.clone && !e.cloned && G.t - e.born > E.clone) { e.cloned=true; spawnEnemy(e.k, e.r, Math.min(9.4, e.x+.6), {child:true}); floatText(e.x, e.r, '複製分身！', 'var(--alert)'); }
    if (E.split && !e.cloned && G.t - e.born > E.split) { e.cloned=true; spawnEnemy(e.k, e.r, Math.min(9.4, e.x+.6), {child:true}); floatText(e.x, e.r, '分裂！', 'var(--alert)'); }
    if (E.burrow) { var ph = (G.t - e.born) % 8; e.burrowed = ph > 5.5; if (e.burrowed) return; }
    if (e.stun > G.t) return;
    var blocker = null, bd = 9;
    G.units.forEach(function(u){
      if (u.r!==e.r || u.hiddenUntil>G.t) return;
      var d = e.x - (u.c+.5);
      if (d>0 && d<=0.75 && d<bd) { bd=d; blocker=u; }
    });
    if (blocker) {
      if (E.eats && E.eats.indexOf(blocker.k)>=0) { floatText(blocker.c+.5, blocker.r, '被吞掉了！', 'var(--alert)'); removeUnit(blocker); return; }
      if (e.k==='myna' && blocker.k==='barbet') blocker.occupied = true;
      var dmg = E.dps * rmul * dt;
      if (E.vs && E.vs[blocker.k]) dmg *= E.vs[blocker.k];
      var BN = NATIVES[blocker.k];
      if (BN.armor) dmg *= BN.armor;
      if (blocker.k==='leopard' && L.rows[blocker.r]==='forest') dmg *= 0.6;
      if (guarded(blocker)) dmg *= 0.7;
      blocker.hp -= dmg; blocker.flash = G.t+.1;
      if (blocker.hp<=0) { floatText(blocker.c+.5, blocker.r, NATIVES[blocker.k].name+'撤離了', 'var(--alert)'); removeUnit(blocker); }
    } else {
      var spd = E.spd * rmul * (e.slow>G.t ? .5 : 1);
      e.x -= spd*dt;
      if (e.x < -0.1) {
        G.bio = Math.max(0, G.bio - E.breach);
        G.breachBy = G.breachBy || {}; G.breachBy[e.k] = (G.breachBy[e.k]||0) + 1;
        var i = G.enemies.indexOf(e); G.enemies.splice(i,1); e.el.remove();
        var core = document.getElementById('core'); core.classList.remove('hit'); void core.offsetWidth; core.classList.add('hit');
        SFX.play('hit');
        floatText(.4, e.r, '−'+E.breach+'%', 'var(--alert)');
      }
    }
  });

  // units
  G.units.slice().forEach(function(u){
    if (G.units.indexOf(u)<0) return;
    var N = NATIVES[u.k];
    var on = N.terr.indexOf(L.rows[u.r])>=0, mult = on?1:.5;
    var robin = G.enemies.some(function(e){ return e.k==='robin' && Math.abs(e.r-u.r)<=2 && Math.abs(e.x-(u.c+.5))<=2.5; });
    var rate = robin ? 1/1.5 : 1;
    u.state = '';
    if (N.kind==='prod') {
      if (u.occupied) { u.state='occupied'; return; }
      if (u.k==='spoonbill' && (polluted[u.r]||hungryAt(u))) { u.state = 'sleep'; return; }
      u.timer += dt*mult;
      if (u.timer >= N.every) { u.timer=0; G.energy=Math.min(999,G.energy+N.amt); SFX.play('coin'); floatText(u.c+.5, u.r, '+'+N.amt+'⚡', 'var(--sun-d)'); }
    } else if (N.kind==='indicator') {
      if (u.hybrid) return;
      var near = u.hiddenUntil<=G.t && G.enemies.some(function(e){ return e.k==='hwt' && Math.abs(e.r-u.r)<=1 && Math.abs(e.x-(u.c+.5))<=1.5; });
      u.hybridT = near ? u.hybridT+dt : Math.max(0, u.hybridT - dt*.3);
      if (u.hybridT >= 10) {
        u.hybrid = true; u.el.querySelector('.nm').textContent='雜頭翁'; u.el.querySelector('.tok>span').className='f-hybrid';
        floatText(u.c+.5, u.r, '被同化了…', 'var(--alert)');
      }
      if (u.hiddenUntil<=G.t) { u.timer += dt; if (u.timer>=N.every){ u.timer=0; G.energy=Math.min(999,G.energy+N.amt); floatText(u.c+.5,u.r,'+'+N.amt+'⚡','var(--sun-d)'); } }
    } else if (N.kind==='shoot' || N.kind==='melee') {
      if ((u.k==='frog' || u.k==='moltrechti') && polluted[u.r]) { u.state='sleep'; return; }
      if (u.k==='egret' && hungryAt(u)) { u.state='sleep'; return; }
      var dmg = N.dmg * mult;
      if (u.k==='magpie') { var helper = [[0,1],[0,-1],[1,0],[-1,0]].some(function(d){ var rr=u.r+d[0], cc=u.c+d[1]; return rr>=0&&rr<5&&cc>=0&&cc<9&&G.grid[rr][cc]&&G.grid[rr][cc].k==='magpie'; }); if (helper) { dmg*=2; u.state='helper'; } }
      var fishBuff = G.units.some(function(f){ return f.k==='fish' && !polluted[f.r] && Math.abs(f.r-u.r)<=1 && Math.abs(f.c-u.c)<=1 && f!==u; });
      if (fishBuff) { dmg *= 1.5; if (!u.state) u.state='buff'; }
      if (salmonRow(u.r)) { dmg *= 1.4; if (!u.state) u.state='buff'; }
      if (robin && !u.state) u.state='robin';
      u.timer += dt*rate;
      if (u.timer < N.every) return;
      if (N.kind==='shoot') {
        var ahead = G.enemies.some(function(e){ return e.r===u.r && !e.burrowed && e.x > u.c+.3 && e.x < 9.6; });
        if (!ahead) { u.timer = N.every; return; }
        u.timer = 0;
        var p = {r:u.r, x:u.c+.75, dmg:dmg, slow:!!N.slow};
        p.el = document.createElement('div'); p.el.className='proj'; p.el.style.background = N.pc;
        document.getElementById('board').appendChild(p.el);
        G.projs.push(p);
      } else {
        var tgt=null, tx=99;
        G.enemies.forEach(function(e){ var d=e.x-(u.c+.5); if (e.r===u.r && !e.burrowed && d>0 && d<=N.reach && e.x<tx) { tx=e.x; tgt=e; } });
        if (!tgt) { u.timer = N.every; return; }
        u.timer = 0;
        if (N.antEater && tgt.k==='ant') { floatText(tgt.x, tgt.r, '吃掉了！', 'var(--leaf-d)'); killEnemy(tgt, true); return; }
        damageEnemy(tgt, dmg);
        floatText(tgt.x, tgt.r, '−'+Math.round(dmg), 'var(--ink)');
        if (ENEMIES[tgt.k].poison) {
          u.hp -= ENEMIES[tgt.k].poison; floatText(u.c+.5, u.r, '中毒！', 'var(--alert)');
          if (!G.tipsShown.poison) { G.tipsShown.poison=1; tip('海蟾蜍的耳後劇毒會反傷近戰動物！改用遠程攻擊或陷阱籠。'); }
          if (u.hp<=0) { floatText(u.c+.5,u.r,N.name+'撤離了','var(--alert)'); removeUnit(u); }
        }
      }
    } else if (N.kind==='aura' || N.kind==='guard') {
      if (polluted[u.r]) u.state='sleep';
    } else if (N.kind==='salmon') {
      if (polluted[u.r]) { u.state='sick'; u.hp -= 15*dt; if (u.hp<=0) { floatText(u.c+.5,u.r,'櫻花鉤吻鮭撤離了','var(--alert)'); removeUnit(u); return; } }
    } else if (N.kind==='heal') {
      var healed = false;
      G.units.forEach(function(f){ if (f!==u && f.k!=='wuto' && f.hp<f.max && Math.abs(f.r-u.r)<=1 && Math.abs(f.c-u.c)<=1) { f.hp = Math.min(f.max, f.hp + N.heal*mult*dt); f.healT = G.t+.3; healed = true; } });
      if (healed) u.state='heal';
    } else if (N.kind==='snipe') {
      u.timer += dt*rate;
      if (u.timer < N.every) return;
      var tg=null;
      G.enemies.forEach(function(e){ if (Math.abs(e.r-u.r)<=1 && e.x<9.4 && (!tg || e.x<tg.x)) tg=e; });
      if (!tg) { u.timer = N.every; return; }
      u.timer = 0;
      var sd = N.dmg*mult*(salmonRow(u.r)?1.4:1);
      tg.mark = G.t + 4;
      floatText(tg.x, tg.r, '🎯−'+Math.round(sd*(tg.mark>G.t?1.3:1)), 'var(--sea)');
      damageEnemy(tg, sd);
      if (robin && !u.state) u.state='robin';
    }
    if (!on && !u.state) u.state='off';
  });

  // projectiles
  G.projs = G.projs.filter(function(p){
    p.x += 6*dt;
    if (p.x > 9.6) { p.el.remove(); return false; }
    var hit = null;
    for (var i=0;i<G.enemies.length;i++){ var e=G.enemies[i]; if (e.r===p.r && !e.burrowed && Math.abs(e.x-p.x)<0.35) { hit=e; break; } }
    if (hit) { if (p.slow) hit.slow = G.t+2; damageEnemy(hit, p.dmg); p.el.remove(); return false; }
    return true;
  });

  // lose checks
  if (G.bio<=0) { endGame(false, '生物多樣性指數歸零了。'); return; }
  if (L.indicators) {
    var alive = G.units.filter(function(u){ return u.k==='wuto' && !u.hybrid; }).length;
    if (alive===0) { endGame(false, '烏頭翁全部被同化或撤離了。'); return; }
  }
}

var BADGE = {occupied:'🏠', sleep:'💤', helper:'💞', buff:'✨', robin:'🎵', off:'⚠️', heal:'💚', sick:'🤢'};
function render(){
  var c = G.cell;
  document.getElementById('hEnergy').textContent = Math.floor(G.energy);
  document.getElementById('hBio').style.width = G.bio+'%';
  document.getElementById('hBioV').textContent = Math.round(G.bio)+'%';
  document.getElementById('hMeter').style.width = G.meter+'%';
  var ult = document.getElementById('ult'); ult.classList.toggle('ready', G.meter>=100);
  var wv = document.getElementById('hWave'), pw = document.getElementById('pWave');
  var canSkip = (G.phase==='prep' || G.phase==='break') && !G.tut;
  if (pw) pw.classList.toggle('can-skip', canSkip);
  var wvHtml;
  if (G.phase==='prep') wvHtml = '倒數 '+Math.ceil(G.timer)+'s' + (canSkip ? '<span class="skip-tag">▶開戰</span>' : '');
  else if (G.phase==='break') wvHtml = '第'+(G.wi+2)+'波 '+Math.ceil(G.timer)+'s' + (canSkip ? '<span class="skip-tag">▶開戰</span>' : '');
  else {
    var rem = G.enemies.length + G.drops.length;
    for (var qi=0;qi<G.queue.length;qi++) rem += ENEMIES[G.queue[qi].k].group || 1;
    wvHtml = '第 '+(G.wi+1)+'/'+G.L.waves.length+' 波 · 剩 '+rem+' 隻';
  }
  if (wvHtml !== G._wvHtml) { G._wvHtml = wvHtml; wv.innerHTML = wvHtml; }
  for (var r=0;r<5;r++){ var fx=document.getElementById('rowfx'+r); fx.className='rowfx'+(G.polluted&&G.polluted[r]?' polluted':(G.cleanUntil[r]>G.t?' clean':'')); }
  document.querySelectorAll('#hand .card').forEach(function(el){
    var id = el.dataset.card; if (id[0]==='t') return;
    var ci = cardInfo(id), cd = G.cds[id]||0;
    el.classList.toggle('poor', G.energy < ci.cost);
    el.classList.toggle('cooling', cd > 0);
    el.querySelector('.cdv').style.height = (cd>0 ? (cd/ci.cd*100) : 0)+'%';
    var cdt = el.querySelector('.cdt');
    if (cdt) cdt.textContent = cd > 0 ? Math.ceil(cd)+'s' : '';
  });
  G.units.forEach(function(u){
    u.el.classList.toggle('damaged', u.hp<u.max);
    u.hpEl.style.width = Math.max(0,u.hp/u.max*100)+'%';
    u.el.classList.toggle('flash', u.flash>G.t);
    u.el.classList.toggle('sleep', u.state==='sleep'||u.state==='occupied'||!!u.hybrid);
    u.el.classList.toggle('hidden', u.hiddenUntil>G.t);
    u.badge.textContent = u.hybrid ? '' : (BADGE[u.state] || (u.healT>G.t ? '💚' : (G.guarded && G.guarded(u) ? '🛡️' : '')));
    if (u.ring) { var pct = Math.min(1,u.hybridT/10); u.ring.style.background = pct>0 && !u.hybrid ? 'conic-gradient(rgba(238,75,58,.55) '+(pct*360)+'deg, transparent 0)' : 'none'; }
  });
  G.enemies.forEach(function(e){
    posEnemy(e);
    e.el.classList.toggle('damaged', e.hp<e.max);
    e.hpEl.style.width = Math.max(0,e.hp/e.max*100)+'%';
    e.el.classList.toggle('flash', e.flash>G.t);
    e.el.classList.toggle('stun', e.stun>G.t);
    e.el.classList.toggle('rage', e.k==='dog' && G.t<G.rageUntil);
    e.el.classList.toggle('burrow', !!e.burrowed);
    e.badge.textContent = e.burrowed ? '🕳️' : e.stun>G.t ? '💫' : (e.mark>G.t ? '🎯' : (e.slow>G.t ? '🫧' : ''));
  });
  G.projs.forEach(function(p){ p.el.style.transform = 'translate('+(p.x*c - c*.1)+'px,'+(p.r*c + c*.4)+'px)'; });
}

function pauseMenu(){
  if (!G || G.over) return;
  G.paused = true;
  var resume = function(){ if (G && !G.over) { G.paused=false; lastTs=performance.now(); } };
  openModal('<h2>暫停中</h2><p>休息一下，外來種也停下來了。</p><div class="row-actions"><button class="btn primary" id="mGo">繼續守護</button><button class="btn" id="mPrep">重新選卡</button><button class="btn" id="mRe">重新開始</button><button class="btn" id="mHome">回關卡</button></div><div class="row-actions"><button class="btn small" id="mMute"></button></div>', { onClose: resume });
  syncMuteBtn();
  document.getElementById('mGo').onclick = function(){ closeModal(true); };
  document.getElementById('mPrep').onclick = function(){ var lid=G.L.id; closeModal(); stopGame(); showPrep(lid); };
  document.getElementById('mRe').onclick = function(){ var L=G.L; closeModal(); stopGame(); startGame(L); };
  document.getElementById('mHome').onclick = function(){ closeModal(); showHome(); };
  document.getElementById('mMute').onclick = function(){ SFX.toggle(); };
}

function endGame(win, reason){
  G.over = true;
  var L = G.L, bio = Math.round(G.bio);
  var alive = G.units.filter(function(u){ return !u.hybrid; }).length;
  if (win && bio < 60) { win = false; reason = '最後的生物多樣性指數只有 '+bio+'%，低於 60%。'; }
  SFX.play(win ? 'win' : 'lose');
  var stars = win ? (bio>=90?3:bio>=75?2:1) : 0;
  var score = bio*10 + alive*50;
  var newly = [];
  if (win) {
    save.stars[L.id] = Math.max(save.stars[L.id]||0, stars);
    L.unlock.forEach(function(k){ if (save.codex.indexOf(k)<0) { save.codex.push(k); newly.push(k); } });
    persist();
  }
  var title = win ? (stars===3 ? '三星完美保育！' : '成功守住防線！') : '防線失守了…';
  var res = {level:L.id, win:!!win, bio:bio, alive:alive, score:score, stars:stars, dur:Math.round(G.t)};
  var upLine = SESSION && API ? '<p class="up" id="upStatus">☁️ 成績上傳中…</p>' : (API ? '<p class="up">登入後，成績就能上傳到排行榜。</p>' : '');
  var upP = SESSION && API ? uploadResult(res) : null;
  if (upP) upP.then(function(r){ upP.r = r; });
  var showUp = function(r){
    var el = document.getElementById('upStatus'); if (!el) return;
    if (r && r.ok) el.textContent = '☁️ 成績已上傳' + (win ? '，這一關你的最高分是 ' + (r.best[L.id-1]||score) + ' 分' : '');
    else { el.textContent = errMsg(r) + (getPending().length ? '（之後會自動補傳）' : ''); el.classList.add('bad'); }
  };
  var breachHtml = '';
  if (G.breachBy && (!win || stars < 3)) {
    var bKeys = Object.keys(G.breachBy).sort(function(a,b){ return G.breachBy[b] - G.breachBy[a]; }).slice(0, 3);
    if (bKeys.length) {
      breachHtml = '<p><b>突破核心棲地的外來種：</b></p><div class="breach-list">' + bKeys.map(function(k){
        var E = ENEMIES[k];
        return '<div class="breach-item">'+tok(E, true)+'<div><b>'+E.name+' ×'+G.breachBy[k]+'</b><small>'+E.tip+'</small></div></div>';
      }).join('') + '</div>';
    }
  }
  var unl = newly.length ? '<p><b>解鎖了 '+newly.length+' 種生態圖鑑：</b></p><div class="unlock-row">'+newly.map(function(k){ return tok(NATIVES[k]||ENEMIES[k], !NATIVES[k]); }).join('')+'</div>' : '';
  var next = win && L.id<LEVELS.length ? '<button class="btn sun" id="rNext">下一關 →</button>' : '';
  setTimeout(function(){
    openModal('<h2 style="text-align:center">'+title+'</h2>'+
      '<div class="bigstars">'+(win?[0,1,2].map(function(i){ return '<span style="color:'+(i<stars?'var(--sun-d)':'#D5E0DA')+'">★</span>'; }).join(''):'<span>🌧️</span>')+'</div>'+
      (reason?'<div class="warn">'+reason+'</div>':'')+
      '<div class="stats"><div><b>'+bio+'%</b><small>生物多樣性</small></div><div><b>'+alive+'</b><small>原生種存活</small></div><div><b>'+score+'</b><small>總分</small></div></div>'+
      breachHtml+
      (win?'':'<p style="color:var(--ink2)">小提示：'+L.recText.replace('建議：','')+'</p>')+
      unl+upLine+
      '<div class="slogan">不棄養・不放生・不餵食</div>'+
      '<div class="row-actions">'+next+'<button class="btn primary" id="rAgain">再玩一次</button>'+(newly.length?'<button class="btn" id="rCodex">看圖鑑</button>':'')+'<button class="btn" id="rHome">回關卡</button></div>', { locked: true });
    document.getElementById('rAgain').onclick = function(){ closeModal(); stopGame(); showPrep(L.id); };
    document.getElementById('rHome').onclick = function(){ closeModal(); showHome(); };
    var rc = document.getElementById('rCodex'); if (rc) rc.onclick = function(){ closeModal(); showCodex(NATIVES[newly[0]]?'native':'inv'); };
    var rn = document.getElementById('rNext'); if (rn) rn.onclick = function(){ closeModal(); showPrep(L.id+1); };
    if (upP) upP.then(showUp);
  }, 500);
}

/* test hook (used only by automated checks) */
window.__island = { get G(){ return G; }, startLevel:function(i){ var L=LEVELS[i-1]; deck={level:i, natives:L.rec.natives.slice(), skills:L.rec.skills.slice()}; startGame(L, true); }, useCard:function(id,r,c){ return useCard(id,r,c); }, update:function(dt){ update(dt); render(); } };

/* 連線碼與邀請碼可以放在網址裡（?c=…&i=… 或舊版的 #c=…）。
 * 連上之後網址會保留 ?c=，iPhone「加入主畫面」時才會一起帶過去（主畫面 App 的儲存空間跟 Safari 是分開的）。 */
function urlParam(name){
  var re = new RegExp('[?&#]' + name + '=([^&#]*)'), m = location.search.match(re) || location.hash.match(re);
  if (!m) return '';
  try { return decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch(e) { return ''; }
}
function keepCodeInUrl(){
  var id = (API.match(GAS_RE) || [])[1]; if (!id) return;
  var inv = lsGet('island-invite') || '';
  var q = '?c=' + id + (inv ? '&i=' + encodeURIComponent(inv) : '');
  if (location.search !== q || location.hash) { try { history.replaceState(null, '', location.pathname + q); } catch(e) {} }
}
function boot(){
  syncSafeArea();
  requestAnimationFrame(syncSafeArea);
  setTimeout(syncSafeArea, 250);
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) { try { navigator.serviceWorker.register('sw.js'); } catch(e) {} }
  var code = urlParam('c'), inv = urlParam('i').trim().slice(0, 40);
  if (inv) lsSet('island-invite', inv);
  var url = code ? codeToUrl(code) : '';
  if (url && url !== API) {
    showHome();
    connectWith(url).then(function(okk){
      showHome();
      if (okk) { keepCodeInUrl(); if (!SESSION) showAuth(lsGet('island-invite') ? 'register' : 'login'); }
      else tipHome('連線連結無法使用，請向管理者確認。');
    });
    return;
  }
  keepCodeInUrl();
  showHome();
  if (!save.seenRules) { save.seenRules = true; persist(); showHowTo(); }
  else if (SESSION && API) api('load', {token:SESSION.token}).then(function(r){
    if (r && r.ok) { adoptServer(r); if (!G) showHome(); }
    else if (r && r.error === 'auth') { SESSION = null; lsSet('island-session', null); loadSave(); if (!G) showHome(); }
  });
}
function tipHome(msg){ openModal('<h2>提醒</h2><p>'+esc(msg)+'</p><button class="btn primary" id="mOk">知道了</button>'); document.getElementById('mOk').onclick = closeModal; }
boot();
})();
