/**
 * 亚庇 3 天行程数据：POI、每日时间轴、美食分组、贴士。
 * 直接修改这里即可更新地图点位与行程文案。
 * 数据核实：2026-12-28
 */
const xhsSearch = function (term) {
  return 'https://www.xiaohongshu.com/search_result?keyword=' + encodeURIComponent(term);
};

const POIS = {
  hkairport: {
    name:'香港国际机场 T1 / T2', en:'Hong Kong International Airport (HKG)', role:'转机',
    tagline:'T1 到达/取行李/寄存 · T2 离境', time:'06:05 到 · 21:30 离', dur:'', price:'',
    lat:22.3080, lng:113.9185,
    desc:'UO261 06:05 到达 T1；UO790 21:30 从 T2 起飞。T1 与 T2 有室内通道，步行约 5–10 分钟；机场快线机场站有月台直达 T2。',
    chips:['T1 到达','T2 离境','T1–T2 步行 5–10 分钟'],
    meta:['📍 香港国际机场','🛫 UO261 06:05 到 / UO790 21:30 离','🧳 T1 L5 可寄存'],
    warn:'香港快运只有购买 U-Connect 才直挂行李；没买就要在 T1 取行李、重新托运。T2 值机在 U 行段 7 楼，起飞前 60 分钟停止值机，登机口起飞前 30 分钟关闭。',
    source:'HK Express / 香港机场', nav:'Hong Kong International Airport Terminal 1'
  },
  hkcentral: {
    name:'香港站 / 中环', en:'Hong Kong Station', role:'交通/起点',
    tagline:'机场快线 24 分钟 · 同日回程免费', time:'07:40 到', dur:'', price:'HK$120（八达通/感应卡）',
    lat:22.284098, lng:114.158920, badge:'站',
    desc:'机场快线到香港站约 24 分钟；用同一张八达通/感应式卡/二维码，同日往返香港站↔机场，回程免费。站内可步行到中环/上环。',
    chips:['24 分钟','同日回程免费','同一张卡'],
    meta:['📍 香港站','🚆 机场↔香港站 HK$120（八达通/感应卡）','💳 需同一支付方式'],
    warn:'单程票不享受回程免费；建议用同一张 Octopus/感应信用卡/二维码。',
    source:'MTR 机场快线', nav:'Hong Kong Station'
  },
  lanfongyuen: {
    name:'兰芳园（中环）', en:'Lan Fong Yuen', role:'早餐',
    tagline:'丝袜奶茶 / 菠萝油 / 葱油鸡扒捞丁', time:'07:45–08:25', dur:'40 分钟', price:'HK$60–100',
    lat:22.28264, lng:114.15380,
    desc:'中环老牌茶餐厅：丝袜奶茶、菠萝油、葱油鸡扒捞丁；7:30 开门，适合机场快线到中环后的第一站。',
    chips:['丝袜奶茶','菠萝油','鸡扒捞丁'],
    meta:['📍 2 Gage Street, Central','🕒 07:30–19:00','💰 人均 HK$60–100'],
    warn:'老店空间小、常拼桌；备现金/八达通，排队时先看门口。',
    source:'公开点评 + OSM', nav:'Lan Fong Yuen 2 Gage Street Central Hong Kong'
  },
  kaukee: {
    name:'九记牛腩', en:'Kau Kee Restaurant', role:'香港午餐备选', tagline:'清汤牛腩 / 咖喱牛腩', time:'午餐备选', dur:'', price:'HK$80–150',
    lat:22.2843, lng:114.1535, food:true, emoji:'🍜',
    desc:'中环歌赋街老店，清汤牛腩、咖喱牛腩；排队常见；D0 中环午餐备选，离大馆/兰芳园近。',
    chips:['清汤牛腩','咖喱牛腩','老店'],
    meta:['📍 21 Gough Street, Central','🕒 12:30–22:00','💰 人均 HK$80–150'],
    source:'公开信息', nav:'Kau Kee Restaurant Central Hong Kong'
  },
  tsimchaikee: {
    name:'沾仔记', en:'Tsim Chai Kee', role:'香港午餐备选', tagline:'鲜虾云吞面', time:'午餐备选', dur:'', price:'HK$50–90',
    lat:22.2847, lng:114.1547, food:true, emoji:'🍜',
    desc:'中环威灵顿街云吞面，鲜虾云吞大颗；和九记二选一。',
    chips:['云吞面','鲜虾','中环'],
    meta:['📍 98 Wellington Street, Central','🕒 10:00–21:00','💰 人均 HK$50–90'],
    source:'公开信息', nav:'Tsim Chai Kee Wellington Street Central Hong Kong'
  },
  yatlok: {
    name:'一乐烧鹅', en:'Yat Lok Restaurant', role:'香港午餐备选', tagline:'烧鹅 / 叉烧', time:'午餐备选', dur:'', price:'HK$80–150',
    lat:22.2837, lng:114.1556, food:true, emoji:'🍗',
    desc:'中环士丹利街烧鹅店，烧鹅/叉烧；排队和价格都要有心理准备。',
    chips:['烧鹅','叉烧','中环'],
    meta:['📍 34–38 Stanley Street, Central','🕒 10:00–21:00','💰 人均 HK$80–150'],
    source:'公开信息', nav:'Yat Lok Restaurant Stanley Street Central Hong Kong'
  },
  peaklower: {
    name:'山顶缆车花园道站', en:'Garden Road Peak Tram Station', role:'缆车',
    tagline:'07:30–23:00 · 提前买票', time:'08:45–09:10', dur:'25 分钟', price:'',
    lat:22.27772, lng:114.15955, badge:'缆',
    desc:'从兰芳园步行约 18 分钟或打车 5–8 分钟到花园道缆车站；山顶缆车 07:30–23:00，提前网上买票可少排队。',
    chips:['07:30–23:00','提前买票','工作日凌霄阁 10:00 开'],
    meta:['📍 Garden Road, Central','🚶 兰芳园步行约 18 分钟','🚗 打车约 5–8 分钟'],
    warn:'12/30 周三凌霄阁 428 观景台 10:00 才开；9 点上山可先走卢吉道免费看维港。',
    source:'山顶缆车官网 + OSM', nav:'Garden Road Peak Tram Station Hong Kong'
  },
  peak: {
    name:'太平山顶 / 凌霄阁', en:'The Peak / Sky Terrace 428', role:'观景',
    tagline:'维港全景 · 10:00 开观景台', time:'09:10–10:30', dur:'1 小时 20 分', price:'',
    lat:22.27134, lng:114.14957,
    desc:'太平山顶看维港全景；12/30 周三凌霄阁 428 观景台 10:00 开放，早到可先走卢吉道（免费）或山顶广场。',
    chips:['维港全景','凌霄阁 10:00 开','卢吉道免费'],
    meta:['📍 The Peak','🕒 缆车 07:30–23:00','🕒 凌霄阁 10:00–22:00（工作日）'],
    warn:'山顶风大，带薄外套；缆车排队超过 30–40 分钟就考虑放弃或改走中环，别影响回机场。',
    source:'山顶缆车官网 + HKO', nav:'The Peak Tower Hong Kong'
  },
  manmo: {
    name:'文武庙 / 荷李活道', en:'Man Mo Temple', role:'中环漫步',
    tagline:'文武庙 / PMQ / 大馆 / 中环街市', time:'10:50–11:50', dur:'1 小时', price:'免费',
    lat:22.283871, lng:114.150158,
    desc:'文武庙、PMQ、荷李活道、大馆、中环街市都在步行范围；11:00 后店铺陆续开门。',
    chips:['文武庙','PMQ','大馆','中环街市'],
    meta:['📍 124–126 Hollywood Road','🕒 文武庙约 08:00–18:00','🚶 中环站步行约 10 分钟'],
    warn:'文武庙内保持安静、不要闪光灯拍神像；中午太阳强，备水。',
    source:'公开信息 + OSM', nav:'Man Mo Temple Hollywood Road Hong Kong'
  },
  centralferry: {
    name:'中环天星码头', en:'Central Star Ferry Pier', role:'渡轮',
    tagline:'中环 ↔ 尖沙咀 6–8 分钟', time:'14:15–14:30', dur:'15 分钟', price:'约 HK$5',
    lat:22.287074, lng:114.161204, badge:'渡',
    desc:'中环↔尖沙咀天星小轮约 6–8 分钟，上层工作日约 HK$5；八达通、支付宝、微信、信用卡都可购票。',
    chips:['6–8 分钟','约 HK$5','八达通/支付宝/微信'],
    meta:['📍 Man Kwong Street, Central','🕒 06:30–23:30','💰 工作日上层约 HK$5'],
    warn:'坐上层视野更好；周末/假期票价略高，现买现走。',
    source:'天星小轮 + OSM', nav:'Central Star Ferry Pier Hong Kong'
  },
  harbourcity: {
    name:'海港城 Harbour City', en:'Harbour City', role:'购物',
    tagline:'广东道 · 10:00–22:00', time:'14:30–16:40', dur:'2 小时 10 分', price:'',
    lat:22.2970015, lng:114.1684199,
    desc:'尖沙咀广东道大型商场，品牌最全；步行约 10 分钟到尖沙咀天星码头回中环。购物优先可把时间加到 2.5–3 小时，相应压缩太平山/中环。',
    chips:['海港城','广东道','天星码头步行 10 分钟'],
    meta:['📍 3–27 Canton Road, TST','🕒 10:00–22:00','🚶 天星码头步行约 10 分钟'],
    warn:'海港城很大，先锁定目标店；买大件留意回程行李额度。',
    source:'公开信息 + OSM', nav:'Harbour City Canton Road Tsim Sha Tsui'
  },
  oceanterminal: {
    name:'海运大厦露天广场', en:'Ocean Terminal Deck', role:'拍照点',
    tagline:'维港正对 · 日落/夜景', time:'14:30–16:40', dur:'10–15 分钟', price:'免费',
    lat:22.2952245, lng:114.1676059, badge:'拍', photo:true,
    desc:'海港城海运大厦顶层露天广场，正对维港；日落、蓝调和夜景都好。D0 购物时顺路，拍 10–15 分钟。',
    chips:['维港正对','日落/夜景','海港城内'],
    meta:['📍 Ocean Terminal, TST','🕒 露天区域','🚶 海港城步行 5–10 分钟'],
    warn:'风大/日晒；日落前 1 小时到；别拍到忘记 16:40 回码头。',
    source:'公开信息 + OSM', nav:'Ocean Terminal Deck Tsim Sha Tsui'
  },
  taikwun: {
    name:'大馆（旧中区警署）', en:'Tai Kwun', role:'拍照点',
    tagline:'红砖/石墙/旋转楼梯', time:'12:50–14:00', dur:'30–45 分钟', price:'免费',
    lat:22.2819, lng:114.1542, badge:'拍', photo:true,
    desc:'中环旧中区警署建筑群，红砖、石墙、楼梯、庭院，适合半身/全身；离中环街市近。',
    chips:['红砖建筑','楼梯/庭院','中环'],
    meta:['📍 10 Hollywood Road, Central','🕒 11:00–23:00','🚶 中环街市步行约 5 分钟'],
    warn:'商拍/三脚架可能受限；尊重场地；室内外光线差别大。',
    source:'Tai Kwun + OSM', nav:'Tai Kwun Hong Kong'
  },
  centralmarket: {
    name:'中环街市', en:'Central Market', role:'拍照点',
    tagline:'复古楼梯/灯牌', time:'12:50–14:00', dur:'20–30 分钟', price:'免费',
    lat:22.2839703, lng:114.1551489, badge:'拍', photo:true,
    desc:'中环街市室内复古楼梯、灯牌、摊位；离中环天星码头和香港站近。',
    chips:['复古楼梯','室内','中环'],
    meta:['📍 93 Queen\'s Road Central','🕒 10:00–22:00','🚶 香港站步行约 5 分钟'],
    warn:'人多时等楼梯空景；室内灯光偏黄，注意白平衡。',
    source:'公开信息 + OSM', nav:'Central Market Hong Kong'
  },
  success_do: {
    name:'① 指定发财｜郑裕玲掌印', en:'Dodo Cheng handprint', role:'成功人士三件套',
    tagline:'指点江山 · 星光大道', time:'可选', dur:'5–10 分钟', price:'免费',
    lat:22.29420, lng:114.17370, badge:'发', photo:true, success:true,
    desc:'在郑裕玲掌印位摆出“一阳指”：指向维港，像刚买下整个中环。背景一样，钱途无量；姿势一样，成功一半。',
    chips:['① 指定发财','郑裕玲掌印','指点江山'],
    meta:['📍 星光大道 K11 Musea 对出海旁','🖐️ 郑裕玲掌印 No.109','🚶 ① 和 ③ 很近'],
    warn:'位置为示意；沿星光大道栏杆找掌印名牌；排队时先看别人怎么摆；不要攀爬栏杆。',
    source:'Avenue of Stars 掌印 + 小红书趋势', nav:'Avenue of Stars Tsim Sha Tsui'
  },
  success_deanie: {
    name:'② 握住财富｜叶德娴掌印', en:'Deanie Ip handprint', role:'成功人士三件套',
    tagline:'握手 · 星光大道', time:'可选', dur:'5–10 分钟', price:'免费',
    lat:22.29405, lng:114.17830, badge:'握', photo:true, success:true,
    desc:'和叶德娴掌印握个手，镜头低一点，把手、掌印和海面一起拍进去。握住财富，不要放。',
    chips:['② 握住财富','叶德娴掌印','握手'],
    meta:['📍 星光大道 K11 Musea 对出海旁','🖐️ 叶德娴掌印 No.102','🚶 ② 要沿星光大道向东走约 400–500 米'],
    warn:'位置为示意；② 和 ①、③ 不在同一个位置，要沿星光大道向东走；预留 45–60 分钟拍齐三张。',
    source:'Avenue of Stars 掌印 + 小红书趋势', nav:'Avenue of Stars Tsim Sha Tsui'
  },
  success_jacky: {
    name:'③ 财向我来｜张学友掌印', en:'Jacky Cheung handprint', role:'成功人士三件套',
    tagline:'招手 · 星光大道', time:'可选', dur:'5–10 分钟', price:'免费',
    lat:22.29435, lng:114.17430, badge:'来', photo:true, success:true,
    desc:'在张学友掌印位向维港招手：“过来吧，财运。”笑着拍，最重要够招积。',
    chips:['③ 财向我来','张学友掌印','招手'],
    meta:['📍 星光大道 K11 Musea 对出海旁','🖐️ 张学友掌印 No.97','🚶 ① 和 ③ 很近'],
    warn:'位置为示意；① 和 ③ 很近，可以用同一个角度拍；② 要再向东走 400–500 米。',
    source:'Avenue of Stars 掌印 + 小红书趋势', nav:'Avenue of Stars Tsim Sha Tsui'
  },
  k11musea: {
    name:'K11 Musea', en:'K11 Musea', role:'购物', tagline:'设计 / 美妆 / 餐饮 · 星光大道旁', time:'可选', dur:'', price:'',
    lat:22.2946, lng:114.1746, shop:true, photo:true, emoji:'🛍️',
    desc:'尖沙咀星光大道旁的艺术商场，设计、美妆、餐饮都有；离天星码头约 10 分钟。',
    chips:['设计','美妆','餐饮'],
    meta:['📍 18 Salisbury Road, TST','🕒 10:00–22:00','🚶 星光大道旁'],
    source:'公开信息 + OSM', nav:'K11 Musea Tsim Sha Tsui'
  },
  ifcmall: {
    name:'IFC Mall', en:'IFC Mall', role:'购物', tagline:'中环金融街 · 香港站上盖', time:'可选', dur:'', price:'',
    lat:22.2851, lng:114.1586, shop:true, emoji:'🛍️',
    desc:'中环金融街大型商场，香港站上盖；回机场前最后补货方便。',
    chips:['香港站上盖','中环','补货'],
    meta:['📍 8 Finance Street, Central','🕒 10:00–22:00','🚇 香港站上盖'],
    source:'公开信息 + OSM', nav:'IFC Mall Central Hong Kong'
  },
  warisansquare: {
    name:'Warisan Square', en:'Warisan Square', role:'购物', tagline:'海滨商场 · 离码头近', time:'可选', dur:'', price:'',
    lat:5.9788416, lng:116.0709985, shop:true, emoji:'🛍️',
    desc:'海滨商场，离南码头和市中心近；有服饰、餐厅和手信。',
    chips:['海滨','服饰','餐厅'],
    meta:['📍 Jalan Tun Fuad Stephens','🕒 10:00–22:00','🚶 南码头步行可达'],
    source:'公开信息 + OSM', nav:'Warisan Square Kota Kinabalu'
  },
  wismamerdeka: {
    name:'Wisma Merdeka', en:'Wisma Merdeka', role:'购物', tagline:'本地商场 · 超市/手信', time:'可选', dur:'', price:'',
    lat:5.9855293, lng:116.0757692, shop:true, emoji:'🛍️',
    desc:'本地人常去的商场，有超市、服饰和手信店；离加雅街很近。',
    chips:['超市','手信','本地'],
    meta:['📍 Jalan Tun Razak','🕒 10:00–22:00','🚶 加雅街步行约 5 分钟'],
    source:'公开信息 + OSM', nav:'Wisma Merdeka Kota Kinabalu'
  },
  tst: {
    name:'尖沙咀海滨 / 星光大道', en:'Tsim Sha Tsui / Avenue of Stars', role:'拍照点',
    tagline:'维港 / 钟楼 / 星光大道', time:'可选', dur:'20–30 分钟', price:'免费',
    lat:22.294147, lng:114.175789, badge:'拍', photo:true,
    desc:'星光大道、钟楼、K11 Musea；从尖沙咀天星码头步行约 10 分钟。如果购物后还有 20–30 分钟，可以拍钟楼/维港；16:40 要回码头，别走太远。',
    chips:['星光大道','钟楼','维港'],
    meta:['📍 Avenue of Stars, TST','🚶 天星码头步行约 10 分钟','🕒 海滨 24 小时'],
    warn:'周末人多；当前 16:40 回码头，时间紧就别去，别误机。',
    source:'公开攻略 + OSM', nav:'Avenue of Stars Tsim Sha Tsui Hong Kong'
  },  hotel: {
    name:'Mercure 市中心美居酒店', en:'Mercure Kota Kinabalu City Centre', role:'住宿',
    tagline:'41 Jalan Gaya · 步行到加雅街/南码头', time:'住宿', dur:'', price:'',
    lat:5.98845, lng:116.07948, base:true,
    desc:'加雅街上的 4 星酒店：出门就是加雅街，过马路是 Suria Sabah；步行 8–10 分钟到 South Jetty。25 楼天台泳池可以看日落。',
    chips:['25F 天台泳池','步行到码头 8–10 分钟','过马路 Suria Sabah'],
    meta:['📍 41 Jalan Gaya','🕒 入住 15:00 / 退房 12:00'],
    warn:'',
    source:'Accor 官网 + Google 评论', nav:'Mercure Kota Kinabalu City Centre'
  },
  airport: {
    name:'亚庇国际机场 T1', en:'Kota Kinabalu International Airport (BKI)', role:'交通',
    tagline:'00:35 落地 / 17:50 返程', time:'12/31 00:35 到 · 1/2 17:50 离', dur:'', price:'',
    lat:5.93750, lng:116.05110, base:true,
    desc:'到达后入境 + 取行李约 30–45 分钟；Grab 到酒店约 15 分钟、RM 20–30。返程建议 14:00–14:30 到机场（国际航班提前约 3 小时）。',
    chips:['Grab 到酒店约 15 分钟','机场→酒店 RM 20–30'],
    meta:['📍 Terminal 1','✈ UO790 00:35 到 / AK1560 17:50 离'],
    warn:'按指示牌到 Grab 上车点，别坐拉客黑车（常见开价 RM50+）。',
    source:'航班截图 + 公开信息', nav:'Kota Kinabalu International Airport Terminal 1'
  },
  southjetty: {
    name:'新哲斯顿码头 South Jetty', en:'Jesselton Point – South Jetty', role:'跳岛码头',
    tagline:'08:00 集合 · 买票/确认返程', time:'08:00 集合', dur:'30 分钟', price:'',
    lat:5.99296, lng:116.07818, base:true,
    desc:'2026 年 2 月起，去东姑阿都拉曼海洋公园的船从旧 Jesselton Point 迁到 South Jetty（JQ Central 附近）。Grab 搜 “South Jetty, Kota Kinabalu Port”，别搜旧码头；从酒店步行约 8–10 分钟。',
    chips:['双岛：Sapi + Manukan','船票约 RM48–58/人','海洋公园保护费另付约 RM25/人'],
    meta:['📍 South Jetty, Kota Kinabalu Port','🕒 08:00 前到柜台','🎟 含往返船 + 救生衣'],
    warn:'上午海面更稳；先拍下返程时刻表，末班船约 15:00–17:00（以当天为准）。浮潜装备可租，先确认价格。',
    source:'Jesselton Point 官方公告 + 沙巴旅游局', nav:'Jesselton Point Ferry Terminal South Jetty Kota Kinabalu'
  },
  dbkk: {
    name:'DBKK Tourist Jetty（备选）', en:'DBKK Tourist Jetty', role:'备选码头',
    tagline:'Suria Sabah 后方 · 备用', time:'备选', dur:'', price:'',
    lat:5.98780, lng:116.07570, base:true,
    desc:'Suria Sabah 后方的市政游客码头，部分船家也会从这里出发；离酒店步行约 5 分钟。出发前一定问清船票在哪边登船，别买错。',
    chips:['离酒店更近','备用出发码头'],
    meta:['📍 Suria Sabah 后方','🚶 酒店步行约 5 分钟'],
    warn:'不是所有船都在这里；以你买的票 / 运营商通知为准。',
    source:'沙巴旅游局', nav:'DBKK Tourist Jetty Kota Kinabalu'
  },
  fookyuen: {
    name:'富源茶餐厅', en:'Fook Yuen Cafe & Bakery', role:'早餐',
    tagline:'青苹果汁 / 咖椰吐司 / 半熟蛋', time:'09:30–10:15', dur:'45 分钟', price:'RM10–20',
    lat:5.985096, lng:116.078005, food:true, sched:'D1 早餐',
    desc:'笔记里被反复回购的现榨青苹果汁，搭配烤面包夹咖椰黄油、半熟蛋、拉茶；先找座位再排队点单。',
    chips:['青苹果汁','咖椰吐司','半熟蛋','拉茶'],
    meta:['🕒 06:00–23:00','💰 人均 RM10–20','📍 69 Jalan Gaya'],
    warn:'人气旺，早餐时段要等位；1/1 节假日可能调整，以现场为准。',
    source:'小红书笔记 1/2 + 公开点评', nav:'Fook Yuen Cafe Gaya Street Kota Kinabalu', emoji:'🍞'
  },
  atkinson: {
    name:'加雅街 · 艾京生钟楼', en:'Atkinson Clock Tower', role:'城市漫步',
    tagline:'1905 年钟楼 · 加雅街南端', time:'10:20–11:10', dur:'50 分钟', price:'免费',
    lat:5.982188, lng:116.077312,
    desc:'从酒店沿加雅街往南走，一路看老店和骑楼，尽头就是 1905 年的艾京生钟楼。上午光线好，适合边走边拍。',
    chips:['免费','1905 年钟楼','加雅街老店'],
    meta:['📍 Jalan Gaya 南端','🚶 酒店步行约 10 分钟'],
    warn:'信号山观景台 2026 年施工暂停开放，这次别去；加雅街周日市集 1/3 才开，也赶不上。',
    source:'OSM + 公开攻略', nav:'Atkinson Clock Tower Kota Kinabalu'
  },
  gayacoconut: {
    name:'加雅椰', en:'Gaya Coconut Shake', role:'甜品加餐',
    tagline:'椰子冰沙 / 椰子布丁', time:'11:20–11:45', dur:'25 分钟', price:'RM8–20',
    lat:5.984062, lng:116.076499, food:true, sched:'D1 加餐', emoji:'🥥',
    desc:'椰子冰沙、椰子冰、椰子布丁；多人可买大杯分享，椰子味很浓。',
    chips:['椰子冰沙','椰子布丁','芒果冰沙'],
    meta:['🕒 Mo–Sa 10:30–19:00','💰 人均 RM8–20','📍 Jalan Pantai'],
    warn:'笔记 2 作者觉得味道浓但不如预期，属于顺路尝鲜型，不必专程排队。',
    source:'小红书笔记 1/2 + 公开点评', nav:'Gaya Coconut Shake Kota Kinabalu'
  },
  ang: {
    name:'洪金买饭店', en:'Ang Restaurant', role:'午餐',
    tagline:'甜鸡翅 / 炸虾仁 / 空心菜 / 滑肉', time:'12:00–13:15', dur:'75 分钟', price:'RM20–40',
    lat:5.98430, lng:116.07730, food:true, sched:'D1 午餐', emoji:'🍗',
    desc:'本地人爱去的煮炒店：甜鸡翅、炸虾仁、空心菜、滑肉；价格友好。笔记写“红金买大饭店”，地图搜 Ang Restaurant / 洪金买饭店。',
    chips:['甜鸡翅','炸虾仁','空心菜','滑肉'],
    meta:['🕒 11:00–20:30（各攻略有差异）','💰 人均 RM20–40','📍 Jalan Kota Kinabalu Lama 3'],
    warn:'午市是否营业各攻略说法不一（有说只做晚市）；若没开，改 5 分钟步行外的怡丰茶室或新记肉骨茶（12:00 开）。',
    source:'小红书笔记 1 + Trip.com', nav:'Ang Restaurant Jalan Kota Kinabalu Lama 3 Kota Kinabalu'
  },
  tanjungaru: {
    name:'丹绒亚路海滩（第一海滩）', en:'Tanjung Aru Beach', role:'日落',
    tagline:'18:11 日落 · 提前 1 小时到', time:'16:45–18:30', dur:'1 小时 45 分', price:'免费',
    lat:5.95000, lng:116.04280,
    desc:'亚庇最经典的日落点，18:11 太阳落下。提前 1 小时到，往海滩右侧礁石区找人少的位置；带驱蚊液和水。',
    chips:['18:11 日落','免费','右侧礁石区人少'],
    meta:['📍 First Beach','🚗 酒店 Grab 约 15 分钟 / RM15–20'],
    warn:'雨季云层厚时看不到太阳，但晚霞仍可能很美；若下雨，改去酒店 25F 天台或海滨长廊。',
    source:'公开攻略 + 天气', nav:'Tanjung Aru Beach Kota Kinabalu'
  },
  leslie: {
    name:'敬文茶餐室', en:'Leslie Cafe', role:'晚餐',
    tagline:'湿奶油虾（开心果酱）/ 咸蛋黄螃蟹', time:'18:45–20:00', dur:'75 分钟', price:'RM50–90',
    lat:5.94220, lng:116.06980, food:true, sched:'D1 晚餐', emoji:'🦐', inCity:false,
    desc:'笔记 2 作者说离开亚庇后一个月还在想念：湿奶油虾带浓郁开心果酱味、咸蛋黄螃蟹、炸鱿鱼 / 大虾；海鲜按重量计价，点单前先问价。',
    chips:['湿奶油虾（开心果酱）','咸蛋黄螃蟹','炸鱿鱼','大虾','隔壁牛油果冰'],
    meta:['🕒 15:00–01:00','💰 人均 RM50–90','📍 Sri Kepayan, Jalan Kepayan'],
    warn:'笔记写“静闻/静文茶餐”，实际是敬文茶餐室 Leslie Cafe；离丹绒亚路约 10–15 分钟 Grab，跨年/元旦建议电话确认并订位。隔壁牛油果冰（绵密、铺奶冻）可当餐后甜品。',
    source:'小红书笔记 2 + 公开点评', nav:'Leslie Cafe Sri Kepayan Kota Kinabalu'
  },
  waterfront: {
    name:'KK Waterfront 跨年倒数（可选）', en:'Kota Kinabalu Waterfront', role:'跨年',
    tagline:'午夜烟花 · 海滨倒数', time:'22:45–00:15', dur:'1 小时 30 分', price:'免费',
    lat:5.979062, lng:116.070055,
    desc:'从酒店步行约 15 分钟到海滨；跨年夜通常有倒数、街头音乐和午夜烟花（以当年官方安排为准）。也可以留在酒店 25F 天台看。',
    chips:['免费','午夜烟花（以官方为准）','步行约 15 分钟'],
    meta:['📍 Kota Kinabalu Waterfront','🚶 酒店步行约 15 分钟'],
    warn:'如果第二天想 8:00 到码头跳岛，00:10 看完就走；人多注意随身包。Sutera Harbour 的 1920s 派对为付费活动。',
    source:'Sutera Harbour 活动页 + 公开信息', nav:'Kota Kinabalu Waterfront'
  },
  sapi: {
    name:'沙比岛 Sapi', en:'Pulau Sapi', role:'跳岛',
    tagline:'浮潜 · 清澈海水 · 2 小时', time:'09:00–11:00', dur:'2 小时', price:'含在船票/保护费',
    lat:6.009494, lng:116.006002,
    desc:'海洋公园里浮潜体验最好的岛之一，岸边就有鱼群和珊瑚；沙滩窄、岸边有礁石，建议穿防刮水鞋。',
    chips:['浮潜','穿水鞋','自带面镜更划算'],
    meta:['📍 Pulau Sapi','🚤 码头船程约 20–30 分钟','🕒 08:30–17:00'],
    warn:'人多，先占树荫/放东西的位置；不要踩珊瑚、不要喂鱼。',
    source:'公开攻略 + OSM', nav:'Pulau Sapi Kota Kinabalu'
  },
  manukan: {
    name:'马奴干岛 Manukan', en:'Pulau Manukan', role:'跳岛',
    tagline:'最大的岛 · 午餐/游泳/树荫', time:'11:15–15:00', dur:'3 小时 45 分', price:'含在船票/保护费',
    lat:5.974188, lng:115.998215,
    desc:'海洋公园里最大的岛，沙滩长、树荫多，有餐厅和小卖部；适合午餐、游泳、躺平。',
    chips:['岛上简餐 RM20–35','沙滩/树荫','有淋浴/厕所'],
    meta:['📍 Pulau Manukan','🕒 08:30–17:00'],
    warn:'岛上餐食偏贵、选择有限，可自带水和零食；下午海面易起浪，15:00 前返程。',
    source:'公开攻略 + OSM', nav:'Pulau Manukan Kota Kinabalu'
  },
  durianparadise: {
    name:'刺天堂', en:'KK Durian Paradise', role:'榴莲甜品',
    tagline:'猫山王榴莲煎蕊 · 现扒果肉', time:'16:05–16:40', dur:'35 分钟', price:'RM20–35',
    lat:5.99275, lng:116.07860, food:true, sched:'D2 加餐', emoji:'🍧',
    desc:'笔记里的“四天堂/刺天堂”：猫山王榴莲煎蕊，现扒果肉铺满，分量不大但口感好。位于 South Jetty 码头底层，下岛就能吃。',
    chips:['猫山王榴莲煎蕊','榴莲冰/ABC','备小额现金'],
    meta:['🕒 11:30–（以现场为准）','💰 约 RM20–35','📍 South Jetty 底层 / Jalan Haji Saman'],
    warn:'只收现金的情况多，备好小额；热门品种可能卖完。',
    source:'小红书笔记 1/2 + Google 评论', nav:'KK Durian Paradise Kota Kinabalu'
  },
  nightmarket: {
    name:'Api-Api 夜市（加雅街）', en:'Api-Api Night Food Market', role:'夜市',
    tagline:'周五/周六 18:00–24:00 · 沙爹/炒粿条/牛油果奶昔', time:'18:00–20:30', dur:'2 小时 30 分', price:'RM20–35',
    lat:5.98580, lng:116.07800, food:true, sched:'D2 晚餐', emoji:'🍢',
    desc:'每周五、六晚整条加雅街封街：沙爹、炒粿条、椰浆饭、炸香蕉、烤海鲜、牛油果奶昔、娘惹糕，还有街头歌手；就在酒店门口。',
    chips:['沙爹','炒粿条','牛油果奶昔','烤海鲜'],
    meta:['🕒 周五、周六 18:00–24:00','💰 人均 RM20–35','📍 Jalan Gaya'],
    warn:'1/1 周五通常照常，但以现场为准；封路，打车回酒店在附近路口下；带现金。',
    source:'Sabah Tourism + 小红书笔记', nav:'Api-Api Night Market Gaya Street Kota Kinabalu'
  },
  street48: {
    name:'48 Street Brothers', en:'48 Street Brothers', role:'榴莲夜宵',
    tagline:'黑刺榴莲 / 山竹 · 品质比天桥下稳', time:'20:40–21:20', dur:'40 分钟', price:'约 RM70–90/个',
    lat:5.98610, lng:116.07650, food:true, sched:'D2 夜宵', emoji:'🍈',
    desc:'笔记 2 推荐：黑刺榴莲、老板送的山竹，品质比天桥下市场好很多。按重量/个计价，先问价再开。',
    chips:['黑刺榴莲','山竹','可挑可换'],
    meta:['📍 48 Jalan Pantai','💰 约 RM70–90/个（猫山王为主，视货源）','🕒 傍晚–夜间'],
    warn:'笔记写“四十八街兄弟会”；榴莲看当天货源，不一定有黑刺；只收现金、记得砍价。',
    source:'小红书笔记 2', nav:'48 Street Brothers Jalan Pantai Kota Kinabalu'
  },
  kinabalu: {
    name:'京那巴鲁咖啡店', en:'Kedai Kopi Kinabalu', role:'早餐',
    tagline:'客家牛肉粉 / 牛筋牛丸 / 鸡翅', time:'07:30–08:10', dur:'40 分钟', price:'RM15–25',
    lat:5.983828, lng:116.076794, food:true, sched:'D3 早餐', emoji:'🍜',
    desc:'笔记 1 里牛肉粉料足，有蹄筋牛丸；也会卖客家牛肉汤、Laksa、鸡翅。早上 6 点开门，适合返程日早午餐。',
    chips:['客家牛肉粉','牛筋/牛丸','鸡翅','砂拉越 Laksa'],
    meta:['🕒 06:00–14:00（周一休）','💰 人均 RM15–25','📍 57 Jalan Pantai（豪丽胜酒店对面）'],
    warn:'笔记写“京纳巴鲁咖啡店”；只做早午市，别排到下午；1/2 周六营业。',
    source:'小红书笔记 1/2 + Wanderlog', nav:'Kedai Kopi Kinabalu 57 Jalan Pantai Kota Kinabalu'
  },
  mosque: {
    name:'水上清真寺', en:'Kota Kinabalu City Mosque', role:'景点',
    tagline:'周六 08:00–12:00 · 租袍 RM5–10', time:'08:35–09:20', dur:'45 分钟', price:'门票 RM5',
    lat:5.995787, lng:116.107715,
    desc:'建在 Likas 湾泻湖上的清真寺，上午顺光、湖面倒影好看。非穆斯林需登记、着装保守，入口可租长袍头巾。',
    chips:['门票 RM5','租袍 RM5–10','周六开放'],
    meta:['🕒 周六–周四 08:00–12:00 / 14:00–15:30 / 16:00–17:00','📍 Jalan Tuaran, Likas','🚗 酒店 Grab 约 12–15 分钟'],
    warn:'周五不对游客开放（所以放周六）；不要进入礼拜区、不要大声喧哗；着装覆盖肩膀和腿。',
    source:'Sabah Tourism + Trip.com', nav:'Kota Kinabalu City Mosque'
  },
  filipino: {
    name:'菲律宾市场 / 加雅街伴手礼', en:'Filipino Market / Handicraft Market', role:'购物',
    tagline:'沙巴茶 / Tenom 咖啡 / 珍珠 / batik', time:'10:15–11:25', dur:'1 小时 10 分', price:'',
    lat:5.98640, lng:116.07600,
    desc:'最后一轮补货：沙巴茶、Tenom 咖啡、白咖啡、珍珠、batik、木雕、小零食；可砍价，带现金。加雅街周日市集 1/3 才开，这次赶不上。',
    chips:['沙巴茶','Tenom 咖啡','珍珠','batik'],
    meta:['📍 海滨旁 / Jalan Haji Saman','🚶 酒店步行约 10 分钟','💵 现金 / 可小幅砍价'],
    warn:'白天市场比夜市安静；买珍珠/木雕多比价。',
    source:'公开攻略', nav:'Filipino Market Kota Kinabalu'
  },
  sasa: {
    name:'莎莎海鲜 Sasa Seafood', en:'Sasa Seafood Restaurant', role:'午餐',
    tagline:'咸蛋黄鱿鱼 / 花螺 / 青苹果汁', time:'11:55–13:40', dur:'1 小时 45 分', price:'RM40–70',
    lat:5.93400, lng:116.08600, food:true, sched:'D3 午餐', emoji:'🦑', inCity:false,
    desc:'笔记 2 推荐：咸蛋黄鱿鱼、花螺、青苹果汁；离机场近、价格便宜。奶油虾、皮皮虾、咸蛋黄软壳蟹被作者认为一般 / 不够新鲜。',
    chips:['咸蛋黄鱿鱼','花螺','青苹果汁'],
    meta:['🕒 11:00–23:30','💰 人均 RM40–70','📍 Jalan Penampang Lama, Penampang'],
    warn:'点位为示意，导航请用弹窗链接；建议提前订位；点海鲜先问价。',
    source:'小红书笔记 2 + 公开点评', nav:'Sasa Seafood Restaurant Jalan Penampang Lama Kota Kinabalu'
  },
  yeefung: {
    name:'怡丰茶室', en:'Yee Fung Laksa', role:'备选午餐',
    tagline:'叻沙 / 咖椰吐司 / 青苹果汁', time:'备选', dur:'', price:'RM15–25',
    lat:5.982332, lng:116.076472, food:true, sched:'备选', emoji:'🍜',
    desc:'加雅街老店。笔记 1 夸叻沙汤底浓郁、虾大颗；笔记 2 却说叻沙普通、沙煲鸡饭有腥味、双层拉茶难喝，只推荐青苹果汁和咖椰吐司——口味分歧大。',
    chips:['咖椰吐司','青苹果汁','叻沙（小份试味）'],
    avoid:'叻沙 / 沙煲鸡饭 / 双层拉茶评价两极，别抱太高期待。',
    meta:['🕒 06:30–17:00','💰 人均 RM15–25','📍 127 Jalan Gaya'],
    source:'小红书笔记 1/2（分歧）', nav:'Yee Fung Laksa 127 Jalan Gaya Kota Kinabalu'
  },
  sinkee: {
    name:'新记肉骨茶', en:'Sin Kee Bah Kut Teh', role:'备选午餐/晚餐',
    tagline:'肉骨茶 + 油条 / 椰子冻', time:'备选', dur:'', price:'RM20–35',
    lat:5.984685, lng:116.076547, food:true, sched:'备选', emoji:'🍲',
    desc:'笔记 1：肉肥瘦相间，汤底带药膳味，配油条吸汤；另一篇笔记说椰子冻很清爽。就在洪金买附近。',
    chips:['肉骨茶','油条','椰子冻'],
    meta:['🕒 12:00–21:30','💰 人均 RM20–35','📍 26 Jalan Pantai'],
    source:'小红书笔记 1 + 公开点评', nav:'Sin Kee Bah Kut Teh 26 Jalan Pantai Kota Kinabalu'
  },
  shiquanshimei: {
    name:'食全食美大排档', en:'Hilltop Restaurant', role:'备选海鲜晚餐',
    tagline:'黑胡椒蟹 / 湿奶油虾 / 咸蛋黄蟹', time:'备选', dur:'', price:'RM50–80',
    lat:5.950088, lng:116.092187, food:true, sched:'备选', emoji:'🦀', inCity:false,
    desc:'笔记 2 作者说“完全不踩雷，无脑冲”：奶油虾、咸蛋黄大螃蟹、黑胡椒蟹、咸蛋黄鱿鱼、青苹果汁；可选大/中/小份，价格便宜。',
    chips:['黑胡椒蟹','湿奶油虾','咸蛋黄蟹','青苹果汁'],
    meta:['🕒 周二–周日 11:00–23:00（周一休）','💰 人均 RM50–80','📍 Kolam Centre, Jalan Lintas, Luyang'],
    warn:'笔记写“十全十美”，实际搜“食全食美 / Hilltop Restaurant”；市区 Grab 约 12–15 分钟，可作 D1/D2 晚餐备选。',
    source:'小红书笔记 2 + 公开点评', nav:'Hilltop Restaurant Kolam Centre Luyang Kota Kinabalu'
  },
  goldenkitchen: {
    name:'金潮海鲜楼', en:'New Golden Kitchen Seafood Restaurant', role:'强烈推荐海鲜',
    tagline:'奶油虾 / 蛋黄蟹 / 炒饭 / 豆腐', time:'备选', dur:'', price:'RM50–90',
    lat:5.941814, lng:116.069474, food:true, sched:'强烈推荐', emoji:'🦐', inCity:false, badge:'金', foodSpot:true,
    desc:'强烈推荐‼️每道菜都不踩雷！！！奶油虾、蛋黄蟹、炒饭、豆腐、苹果汁、奶茶。Sri Kepayan，离机场近；D3 午餐可选，和敬文同一片商业区。',
    chips:['奶油虾','蛋黄蟹','炒饭','豆腐','苹果汁','奶茶'],
    meta:['🕒 12:00–22:00','💰 人均 RM50–90','📍 Lot 1 Block F, Sri Kepayan'],
    warn:'地图搜“新金潮海鲜楼 / New Golden Kitchen”；D3 午餐备选，想吃金潮就把莎莎换成它。',
    source:'小红书强推 + 公开点评', nav:'New Golden Kitchen Seafood Restaurant Sri Kepayan Kota Kinabalu'
  },
  durianmarket: {
    name:'天桥下榴莲市场', en:'Durian stalls under Segama bridge', role:'备选榴莲',
    tagline:'猫山王为主 · 砍价/辨真假黑刺', time:'备选', dur:'', price:'RM70–90/个',
    lat:5.982995, lng:116.074286, food:true, sched:'备选', emoji:'🍈',
    desc:'晚上在 Segama 天桥下的榴莲摊，猫山王为主，七八十马币一个，可挑可换；笔记 2 说品质不如 48 Street Brothers。',
    chips:['猫山王','黑刺（小心假货）'],
    meta:['📍 Segama 天桥下','💰 RM70–90/个','🕒 傍晚–夜间'],
    warn:'一定砍价、辨别真假黑刺；怕踩坑就直接去 48 Street Brothers。',
    source:'小红书笔记 1/2 + OSM', nav:'Durian stalls Segama Kota Kinabalu'
  },
  borenos: {
    name:'Borenos 炸鸡', en:'Borenos Fried Chicken', role:'夜宵/快餐',
    tagline:'本地连锁 · 外酥里嫩大块', time:'备选', dur:'', price:'RM15–25',
    lat:5.975401, lng:116.073355, food:true, sched:'备选', emoji:'🍗',
    desc:'沙巴本地炸鸡连锁，外酥里嫩、块头大；Asia City 店 24 小时，适合夜宵。笔记里的 “Boring nose 炸鸡” 很可能是它的音译/笔误。',
    chips:['炸鸡','24 小时'],
    meta:['🕒 24 小时（Asia City）','💰 人均 RM15–25','📍 G23, Kompleks Asia City'],
    warn:'位置为 Asia City；不是笔记原名的精确核实，属推断。',
    source:'小红书笔记 1（名称存疑）+ 官方门店', nav:'Borenos Fried Chicken Asia City Kota Kinabalu'
  },
  suriasabah: {
    name:'Suria Sabah 商场', en:'Suria Sabah', role:'雨天备选',
    tagline:'过马路即到 · 10:00–22:00', time:'备选', dur:'', price:'',
    lat:5.987619, lng:116.077167, backup:true,
    desc:'酒店对面的大商场，超市、餐饮、电影院；下雨时最佳躲雨点。',
    chips:['空调商场','10:00–22:00'],
    meta:['📍 1 Jalan Tun Fuad Stephens','🚶 酒店过马路'],
    source:'公开信息', nav:'Suria Sabah Kota Kinabalu'
  },
  imago: {
    name:'Imago 商场', en:'Imago Shopping Mall', role:'雨天备选',
    tagline:'Grab 8–10 分钟 · 10:00–22:00', time:'备选', dur:'', price:'',
    lat:5.970727, lng:116.066330, backup:true,
    desc:'更大的商场，Borenos、超市、影院；雨天可逛半天。',
    chips:['Borenos','超市','影院'],
    meta:['📍 Jalan Coastal','🚗 酒店 Grab 约 8–10 分钟'],
    source:'公开信息', nav:'Imago Shopping Mall Kota Kinabalu'
  },
  museum: {
    name:'沙巴州博物馆', en:'Sabah State Museum', role:'雨天备选',
    tagline:'09:00–17:00 · 外国人 RM15', time:'备选', dur:'', price:'RM15',
    lat:5.960407, lng:116.071524, backup:true,
    desc:'了解沙巴历史/民族文化；雨天备选，Grab 约 12 分钟。',
    chips:['外国人 RM15','09:00–17:00'],
    meta:['📍 Jalan Kebajikan','🚗 酒店 Grab 约 12 分钟'],
    source:'沙巴博物馆官网', nav:'Sabah State Museum Kota Kinabalu'
  },
  perdanapark: {
    name:'Perdana Park 音乐喷泉', en:'Perdana Park Musical Fountain', role:'雨天备选',
    tagline:'日落后场次 · 免费', time:'备选', dur:'', price:'免费',
    lat:5.950426, lng:116.050131, backup:true,
    desc:'丹绒亚路旁的小公园，音乐喷泉傍晚有场次（以现场为准）；白天太晒。',
    chips:['免费','音乐喷泉','靠丹绒亚路'],
    meta:['📍 Tanjung Aru','🚗 酒店 Grab 约 15 分钟'],
    source:'沙巴旅游局', nav:'Perdana Park Tanjung Aru Kota Kinabalu'
  },
  signalhill: {
    name:'信号山观景台（暂停开放）', en:'Signal Hill Observatory Tower', role:'别去',
    tagline:'2026 年施工 · Temporarily Closed', time:'暂停开放', dur:'', price:'',
    lat:5.985637, lng:116.079158, backup:true, closed:true,
    desc:'2026 年施工，OSM 与 Wanderlog 均标注 Temporarily Closed；这次不要安排。',
    chips:['施工暂停开放'],
    meta:['⚠ 2026 年施工'],
    warn:'白跑一趟不值得；想看城市全景，去酒店 25F 天台或海滨。',
    source:'OSM + Wanderlog', nav:'Signal Hill Observatory Kota Kinabalu'
  }
};

Object.keys(POIS).forEach(id=>{ POIS[id].id=id; });

// 每个机位的小红书搜索入口（不抓取图片；只跳转）
const XHS_LINKS = {
  tanjungaru: [
    {label:'日落人像', term:'丹绒亚路 日落 拍照'},
    {label:'剪影姿势', term:'亚庇 日落 剪影'},
    {label:'椰林/长椅', term:'丹绒亚路 椰林 拍照'}
  ],
  waterfront: [
    {label:'海滨人像', term:'亚庇 海滨 拍照'},
    {label:'逆光/剪影', term:'亚庇 海滨 剪影'},
    {label:'情侣拍照', term:'亚庇 日落 情侣 拍照'}
  ],
  sapi: [
    {label:'沙比岛拍照', term:'沙比岛 拍照'},
    {label:'沙滩姿势', term:'沙比岛 姿势'},
    {label:'跳岛穿搭', term:'亚庇 跳岛 穿搭'}
  ],
  manukan: [
    {label:'马努干岛拍照', term:'马努干岛 拍照'},
    {label:'栈桥/秋千', term:'马努干岛 栈桥 拍照'},
    {label:'浮潜人像', term:'亚庇 浮潜 拍照'}
  ],
  mosque: [
    {label:'水上清真寺', term:'水上清真寺 拍照'},
    {label:'对称机位', term:'亚庇 清真寺 机位'},
    {label:'清真寺穿搭', term:'清真寺 穿搭 拍照'}
  ],
  atkinson: [
    {label:'加雅街街拍', term:'亚庇 加雅街 拍照'},
    {label:'涂鸦墙', term:'亚庇 涂鸦墙 拍照'},
    {label:'蓝色银行', term:'亚庇 蓝色银行 拍照'}
  ],
  nightmarket: [
    {label:'夜市人像', term:'亚庇 夜市 拍照'},
    {label:'加雅街夜市', term:'加雅街 夜市 拍照'}
  ],
  goldenkitchen: [
    {label:'金潮奶油虾', term:'金潮海鲜楼 奶油虾'},
    {label:'金潮蛋黄蟹', term:'金潮海鲜楼 蛋黄蟹'},
    {label:'亚庇金潮', term:'亚庇 金潮 海鲜'}
  ],
  harbourcity: [
    {label:'海港城拍照', term:'海港城 拍照'},
    {label:'香港街拍', term:'香港 街拍 人像'}
  ],
  peak: [
    {label:'太平山拍照', term:'太平山 拍照'},
    {label:'山顶人像', term:'太平山 人像'}
  ],
  success_do: [
    {label:'郑裕玲掌印', term:'郑裕玲 掌印 打卡'},
    {label:'指定发财', term:'指定发财 星光大道'},
    {label:'成功人士三件套', term:'成功人士三件套 指定发财'}
  ],
  success_deanie: [
    {label:'叶德娴掌印', term:'叶德娴 掌印 打卡'},
    {label:'握住财富', term:'握住财富 星光大道'},
    {label:'成功人士三件套', term:'成功人士三件套 握住财富'}
  ],
  success_jacky: [
    {label:'张学友掌印', term:'张学友 掌印 打卡'},
    {label:'财向我来', term:'财向我来 星光大道'},
    {label:'成功人士三件套', term:'成功人士三件套 财向我来'}
  ],
  tst: [
    {label:'星光大道拍照', term:'星光大道 拍照'},
    {label:'尖沙咀海滨', term:'尖沙咀海滨 拍照'},
    {label:'维港人像', term:'维港 人像 拍照'}
  ],
  manmo: [
    {label:'文武庙拍照', term:'文武庙 拍照'},
    {label:'荷李活道街拍', term:'荷李活道 街拍'},
    {label:'中环涂鸦墙', term:'中环 涂鸦墙 拍照'}
  ],
  centralferry: [
    {label:'天星码头拍照', term:'中环天星码头 拍照'},
    {label:'天星小轮', term:'天星小轮 拍照'},
    {label:'维港渡轮', term:'维港 渡轮 人像'}
  ],
  oceanterminal: [
    {label:'海运大厦拍照', term:'海运大厦 拍照'},
    {label:'海港城天台', term:'海港城 天台 拍照'},
    {label:'维港日落', term:'维港 日落 剪影'}
  ],
  taikwun: [
    {label:'大馆拍照', term:'大馆 拍照'},
    {label:'大馆人像', term:'大馆 人像'},
    {label:'中环街拍', term:'中环 街拍'}
  ],
  centralmarket: [
    {label:'中环街市拍照', term:'中环街市 拍照'},
    {label:'中环复古', term:'中环 复古 拍照'}
  ]
};
Object.keys(XHS_LINKS).forEach(function (id) {
  if (!POIS[id]) return;
  POIS[id].xhs = XHS_LINKS[id].map(function (x) {
    return { label: x.label, url: xhsSearch(x.term) };
  });
});

// 分类：吃饭 / 购物 / 拍照；城市按经纬度区分（香港 lat > 20，亚庇 lat < 10）
['suriasabah','imago','filipino','harbourcity','k11musea','ifcmall','warisansquare','wismamerdeka','nightmarket','durianmarket'].forEach(function (id) {
  if (POIS[id]) POIS[id].shop = true;
});
['tanjungaru','waterfront','sapi','manukan','mosque','atkinson','peak','manmo','centralferry','harbourcity','tst','oceanterminal','taikwun','centralmarket','success_do','success_deanie','success_jacky','k11musea','nightmarket'].forEach(function (id) {
  if (POIS[id]) POIS[id].photo = true;
});
if (POIS.lanfongyuen) POIS.lanfongyuen.food = true;

const DAYS = {
  hk: {
    label:'D0 · 12/30 周三', kicker:'12/30 周三', chipLabel:'D0 · 香港',
    title:'香港转机日', color:'#b45309',
    sub:'06:05 到 T1，21:30 从 T2 飞亚庇；先处理行李，再走中环—太平山—天星小轮—尖沙咀。香港和亚庇天气看「天气」Tab（已接入香港，按天/时段显示）。',
    chips:['06:05–21:30','机场快线 24 分钟','T1 L5 可存行李'],
    route:['hkairport','hkcentral','lanfongyuen','peaklower','peak','manmo','centralferry','harbourcity','centralferry','hkcentral','hkairport'],
    photoSpots:['success_do','success_deanie','success_jacky','oceanterminal','taikwun','centralmarket'],
    items:[
      {time:'06:05', end:'06:50', dur:'45 分钟', poi:'hkairport', title:'T1 入境 + 取行李', sub:'如果已买 U-Connect，行李直挂 BKI，跳过取行李'},
      {time:'06:50', end:'07:10', dur:'20 分钟', poi:'hkairport', title:'T1 L5 寄存行李', sub:'05:30–01:30；HK$14/小时/件，24h 上限 HK$165/件'},
      {time:'07:10', end:'07:40', dur:'30 分钟', title:'机场快线 → 香港站', sub:'24 分钟；同日往返用同一张八达通/感应卡，回程免费', transit:true},
      {time:'07:45', end:'08:25', dur:'40 分钟', poi:'lanfongyuen'},
      {time:'08:25', end:'08:45', dur:'20 分钟', title:'去太平山顶（2→3）', sub:'打车直达约 15–20 分钟 / HK$80–120；或步行/打车 5–8 分钟到花园道站 + 山顶缆车 7 分钟', transit:true},
      {time:'08:45', end:'09:10', dur:'25 分钟', title:'山顶缆车上山', sub:'提前买票；12/30 周三凌霄阁 10:00 开', transit:true},
      {time:'09:10', end:'10:30', dur:'1 小时 20 分', poi:'peak'},
      {time:'10:30', end:'10:50', dur:'20 分钟', title:'下山去文武庙（3→4）', sub:'山顶缆车下山到花园道 + 步行约 15 分钟；或打车约 15–20 分钟 / HK$80–100', transit:true},
      {time:'10:50', end:'11:50', dur:'1 小时', poi:'manmo'},
      {time:'11:50', end:'12:50', dur:'1 小时', title:'中环午餐', sub:'沾仔记/九记/陆羽/添好运等；按排队情况选'},
      {time:'12:50', end:'14:00', dur:'1 小时 10 分', title:'大馆 / 中环街市 / SoHo', sub:'步行范围；也可在置地广场/IFC 吹空调'},
      {time:'14:00', end:'14:15', dur:'15 分钟', title:'步行去中环天星码头', sub:'约 15 分钟；也可打车', transit:true},
      {time:'14:15', end:'14:30', dur:'15 分钟', title:'天星小轮 → 尖沙咀', sub:'约 6–8 分钟；上层工作日约 HK$5', transit:true},
      {time:'14:30', end:'16:40', dur:'2 小时 10 分', poi:'harbourcity'},
      {time:'16:40', end:'17:00', dur:'20 分钟', title:'步行去尖沙咀天星码头', sub:'约 10 分钟；也可打车', transit:true},
      {time:'17:00', end:'17:15', dur:'15 分钟', title:'天星小轮回中环', sub:'约 6–8 分钟', transit:true},
      {time:'17:15', end:'17:30', dur:'15 分钟', title:'步行去香港站', sub:'约 8–10 分钟', transit:true},
      {time:'17:30', end:'17:55', dur:'25 分钟', title:'机场快线 → 机场', sub:'24 分钟；同一张卡回程免费', transit:true},
      {time:'17:55', end:'18:15', dur:'20 分钟', poi:'hkairport', title:'T1 取行李', sub:'如果行李直挂 BKI，直接去 T2'},
      {time:'18:15', end:'18:30', dur:'15 分钟', title:'T1 → T2（室内步行）', sub:'约 5–10 分钟；T2 离境', transit:true},
      {time:'18:30', end:'19:00', dur:'30 分钟', poi:'hkairport', title:'T2 值机 / 行李托运', sub:'U 行段 7 楼；起飞前 60 分钟停止值机，建议 2 小时前到'},
      {time:'19:00', end:'21:30', dur:'2 小时 30 分', title:'安检 / 出境 / 候机', sub:'登机口 21:00 关闭；21:30 UO790 → 亚庇'}
    ],
    note:'<b>行李：</b>HK Express 只有购买 U-Connect 才直挂亚庇；没有就 T1 取行李、T1 L5 寄存、T2 重新托运。<br><b>5→1 回机场：</b>16:40 海港城步行约 10 分钟到尖沙咀天星码头 → 小轮 6–8 分钟到中环 → 步行 8–10 分钟到香港站 → 机场快线 24 分钟。最晚 17:15–17:30 离开尖沙咀；超时可直接打车到机场（约 35–45 分钟，HK$300–400）。机场快线用同一张八达通最稳，同日回程免费。<br><b>成功人士三件套：</b>① 和 ③ 很近（K11 海旁），② 向东 400–500 米；拍齐 45–60 分钟，时间紧只拍①+③。'
  },  d1: {
    label:'D1 · 12/31 周四', kicker:'12/31 周四', chipLabel:'D1 · 12/31',
    title:'落地 · 城市 · 日落 · 跨年', color:'#f97316',
    sub:'12/31 00:35 落地亚庇，01:50 左右到酒店入住；睡到自然醒，白天逛加雅街，傍晚日落，晚上可选跨年。',
    chips:['00:35–00:15','01:50 到酒店','含休息'],
    route:['airport','hotel','fookyuen','atkinson','gayacoconut','ang','hotel','tanjungaru','leslie','hotel','waterfront'],
    items:[
      {time:'00:35', end:'01:15', dur:'40 分钟', poi:'airport', title:'落地 BKI T1 / 入境 + 取行李', sub:'UO790 00:35 到；入境、取行李、过海关'},
      {time:'01:15', end:'01:35', dur:'20 分钟', title:'Grab 去酒店', sub:'RM20–30，约 15–20 分钟；按指示牌到 Grab 上车点', transit:true},
      {time:'01:35', end:'01:50', dur:'15 分钟', poi:'hotel', title:'到达酒店 / 凌晨入住', sub:'提前告知酒店晚到；订单需覆盖 12/30 晚'},
      {time:'01:50', end:'09:30', dur:'7 小时 40 分', title:'回房睡觉 / 休息', sub:'睡到自然醒；今天不排早活动'},
      {time:'09:30', end:'10:15', dur:'45 分钟', poi:'fookyuen'},
      {time:'10:15', end:'10:20', dur:'5 分钟', title:'步行去加雅街南端', sub:'沿加雅街走，顺路看骑楼', transit:true},
      {time:'10:20', end:'11:10', dur:'50 分钟', poi:'atkinson'},
      {time:'11:10', end:'11:20', dur:'10 分钟', title:'步行去加雅椰', sub:'约 400 米', transit:true},
      {time:'11:20', end:'11:45', dur:'25 分钟', poi:'gayacoconut'},
      {time:'11:45', end:'11:55', dur:'10 分钟', title:'步行去洪金买', sub:'约 400 米', transit:true},
      {time:'12:00', end:'13:15', dur:'75 分钟', poi:'ang'},
      {time:'13:15', end:'13:25', dur:'10 分钟', title:'步行回酒店', sub:'约 300 米', transit:true},
      {time:'13:25', end:'16:30', dur:'3 小时 05 分', title:'回酒店休息 / 25F 天台泳池', sub:'泳池免费；下雨就过马路逛 Suria Sabah'},
      {time:'16:30', end:'16:45', dur:'15 分钟', title:'Grab 去丹绒亚路', sub:'RM15–20；日落 18:11', transit:true},
      {time:'16:45', end:'18:30', dur:'1 小时 45 分', poi:'tanjungaru'},
      {time:'18:30', end:'18:45', dur:'15 分钟', title:'Grab 去敬文茶餐室', sub:'往机场方向，约 15 分钟', transit:true},
      {time:'18:45', end:'20:00', dur:'75 分钟', poi:'leslie'},
      {time:'20:00', end:'20:15', dur:'15 分钟', title:'Grab 回酒店', sub:'约 15 分钟', transit:true},
      {time:'20:15', end:'22:30', dur:'2 小时 15 分', title:'回酒店休息 / 跨年准备', sub:'想早睡也可以跳过下面的倒数'},
      {time:'22:30', end:'22:45', dur:'15 分钟', title:'步行去 KK Waterfront', sub:'约 15 分钟；也可留酒店天台', transit:true},
      {time:'22:45', end:'00:15', dur:'1 小时 30 分', poi:'waterfront'}
    ],
    note:'<b>凌晨到达：</b>订单必须覆盖 12/30 晚；提前告知酒店 01:50 到店，避免被当成 no-show。若订单从 12/31 开始，酒店可能 15:00 才给房，需先补 12/30 晚。<br><b>Plan B：</b>12/31 傍晚若下雨，日落改到 1/1 跳岛回来 17:10 再去丹绒亚路（夜市 19:00 到）；或直接酒店 25F 天台看晚霞。跨年倒数以当年官方安排为准，想早睡就跳过。'
  },
  d2: {
    label:'D2 · 1/1 周五', kicker:'1/1 周五', chipLabel:'D2 · 1/1',
    title:'跳岛 · 夜市', color:'#0f9d8a',
    sub:'全天最长的一天：上午浮潜、中午岛上躺平，15:00 前返程；晚上回加雅街夜市和榴莲。',
    chips:['07:15–21:30','跳岛约 7 小时','强度中等'],
    route:['hotel','southjetty','sapi','manukan','southjetty','durianparadise','hotel','nightmarket','street48'],
    items:[
      {time:'07:15', end:'08:00', dur:'45 分钟', title:'早餐（酒店 / 富源）', sub:'7:15 吃完就走，别踩点'},
      {time:'08:00', end:'08:30', dur:'30 分钟', poi:'southjetty', title:'South Jetty 买票 / 集合', sub:'认准 South Jetty，别去旧码头'},
      {time:'08:30', end:'09:00', dur:'30 分钟', title:'快艇去沙比岛', sub:'船程约 20–30 分钟', transit:true},
      {time:'09:00', end:'11:00', dur:'2 小时', poi:'sapi'},
      {time:'11:00', end:'11:15', dur:'15 分钟', title:'船去马奴干岛', sub:'约 10–15 分钟', transit:true},
      {time:'11:15', end:'15:00', dur:'3 小时 45 分', poi:'manukan'},
      {time:'15:00', end:'15:30', dur:'30 分钟', title:'返程船回 South Jetty', sub:'别拖到最后一班', transit:true},
      {time:'16:05', end:'16:40', dur:'35 分钟', poi:'durianparadise'},
      {time:'16:40', end:'16:50', dur:'10 分钟', title:'步行回酒店', sub:'约 8–10 分钟', transit:true},
      {time:'16:50', end:'17:50', dur:'1 小时', title:'洗澡 / 休息', sub:'把湿衣服换掉；手机充电'},
      {time:'17:50', end:'18:00', dur:'10 分钟', title:'步行去加雅街夜市', sub:'就在酒店门口', transit:true},
      {time:'18:00', end:'20:30', dur:'2 小时 30 分', poi:'nightmarket'},
      {time:'20:30', end:'20:40', dur:'10 分钟', title:'步行去 48 Street Brothers', sub:'约 300 米', transit:true},
      {time:'20:40', end:'21:20', dur:'40 分钟', poi:'street48'},
      {time:'21:20', end:'21:30', dur:'10 分钟', title:'步行回酒店', sub:'约 5–10 分钟', transit:true}
    ],
    note:'<b>Plan B：</b>若 1/1 停航或大风浪，改沙巴州博物馆（RM15）+ Suria Sabah / Imago + 按摩 + 海鲜；夜市照逛。想再吃一顿海鲜，可把夜市当小吃，晚餐去食全食美（Grab 12–15 分钟）。'
  },
  d3: {
    label:'D3 · 1/2 周六', kicker:'1/2 周六', chipLabel:'D3 · 1/2',
    title:'清真寺 · 返程', color:'#5b5bd6',
    sub:'上午清真寺，11:25 前买完伴手礼；午餐去机场方向的莎莎，14:00 到机场，给 17:50 航班留足缓冲。',
    chips:['07:30–14:00','机场缓冲 3h55','节奏轻松'],
    route:['hotel','kinabalu','mosque','hotel','filipino','sasa','airport'],
    foodSpots:['goldenkitchen'],
    items:[
      {time:'07:30', end:'08:10', dur:'40 分钟', poi:'kinabalu'},
      {time:'08:10', end:'08:20', dur:'10 分钟', title:'步行回酒店 / 取随身物品', sub:'约 400 米', transit:true},
      {time:'08:20', end:'08:35', dur:'15 分钟', title:'Grab 去水上清真寺', sub:'RM12–18', transit:true},
      {time:'08:35', end:'09:20', dur:'45 分钟', poi:'mosque'},
      {time:'09:20', end:'09:35', dur:'15 分钟', title:'Grab 回酒店', sub:'约 12–15 分钟', transit:true},
      {time:'09:35', end:'10:00', dur:'25 分钟', poi:'hotel', title:'退房 / 寄存行李', sub:'退房 12:00；先存包，11:25 回来取'},
      {time:'10:00', end:'10:15', dur:'15 分钟', title:'步行去加雅街 / 菲律宾市场', sub:'约 600 米', transit:true},
      {time:'10:15', end:'11:25', dur:'1 小时 10 分', poi:'filipino'},
      {time:'11:25', end:'11:35', dur:'10 分钟', title:'回酒店取行李', sub:'行李寄存在前台', transit:true},
      {time:'11:35', end:'11:55', dur:'20 分钟', title:'Grab 去莎莎海鲜', sub:'往 Penampang 方向', transit:true},
      {time:'11:55', end:'13:40', dur:'1 小时 45 分', poi:'sasa'},
      {time:'13:40', end:'13:55', dur:'15 分钟', title:'Grab 去机场', sub:'T1，约 10–15 分钟', transit:true},
      {time:'13:55', end:'17:50', dur:'3 小时 55 分', poi:'airport', title:'到机场 / 值机安检', sub:'17:50 AK1560 → 23:15 北京大兴'}
    ],
    note:'<b>午餐三选一：</b>A 莎莎（离机场近，11:00 开）；B 金潮海鲜楼（强烈推荐，Sri Kepayan，离机场近）；C 市区洪金买 / 新记，14:15 再出发。买了大件伴手礼就先寄前台或直接带去餐厅。'
  }
};

const FOOD_GROUPS = [
  {title:'强烈推荐', ids:['goldenkitchen']},
  {title:'已排', ids:['fookyuen','gayacoconut','ang','leslie','durianparadise','nightmarket','street48','kinabalu','sasa']},
  {title:'市区备选', ids:['yeefung','sinkee','durianmarket','borenos']},
  {title:'机场方向', ids:['shiquanshimei']}
];

const TIPS_HTML = `
<details class="tip">
  <summary>⚠️ 行前 4 件事（最重要）</summary>
  <div class="tip-body">
    <p><b>酒店：</b>加雅街 Mercure；入住 15:00 / 退房 12:00；凌晨到店提前告知酒店。</p>
    <p><b>MDAC 与沙巴入境章：</b>中国普通护照按中马互免签证协定免签（单次停留不超过 30 天，每 180 日累计不超过 90 天），但抵达前 3 天内要填马来西亚电子入境卡 MDAC（免费），截图并打印一份；护照有效期 6 个月以上，备好回程机票/酒店订单。入境沙巴时确认护照盖了入境章，漏盖要及时找移民官补。</p>
    <p><b>Grab + 现金：</b>Grab 已绑支付宝（自动按汇率扣人民币，无需国际信用卡）；同时备 RM 现金——夜市、榴莲摊、部分老店只收现金，万一个别订单不支持支付宝或手机没电也能现金付 Grab。</p>
    <p><b>跳岛：</b>提前一天订或 08:00 到 South Jetty 现买；选可因天气改期/退款的。带防水袋、水鞋、防晒、换洗衣物。</p>
  </div>
</details>
<details class="tip">
  <summary>🛍️ 香港购物</summary>
  <div class="tip-body">
    <p><b>主选：海港城 Harbour City</b>（尖沙咀广东道 3–27 号，10:00–22:00）——品牌最全，离尖沙咀天星码头步行约 10 分钟；D0 14:30–16:40。</p>
    <ul>
      <li><b>K11 Musea</b>：尖沙咀梳士巴利道 18 号，10:00–22:00，星光大道旁，设计/美妆/餐饮。</li>
      <li><b>IFC Mall</b>：中环金融街 8 号，10:00–22:00，机场快线香港站上盖，回机场前可最后补货。</li>
      <li>时间紧就只逛海港城；购物优先可放弃太平山，把 09:00–12:00 留给中环/海港城。</li>
    </ul>
  </div>
</details>
<details class="tip">
  <summary>🏨 酒店与海景房（Mercure）</summary>
  <div class="tip-body">
    <p><b>先订对房型：</b>官方写 15:00 入住、12:00 退房；想住海景，建议直接预订/升级 <b>Sea View / Ocean View</b> 房型，而不是只在备注里写。公开房型里标准房多是<b>城市/庭院景观</b>，海景更多出现在 1/2/3 卧室套房；订前看清“景观”一栏。部分“海景”是<b>部分海景</b>，低楼层可能被楼或施工挡住，高层更稳。</p>
    <ul>
      <li><b>提前 3–7 天</b>发邮件或在 Accor APP 留言：高层、海景（partial sea view 也接受）、安静、远离电梯、有窗；<b>24–48 小时前再确认一次</b>。</li>
      <li>联系酒店：<b>H9416-RE@accor.com</b> / +60 154 876 1881（以确认邮件为准）。</li>
      <li>海景房看日落不保证；<b>25F 天台泳池 / 海滨</b>更稳。</li>
      <li>周五/周六楼下加雅街夜市封路，怕吵要高楼层；凌晨到店提前告知酒店。</li>
      <li>设施偏旧、隔音评价一般；对气味/噪音敏感，进房先检查，有问题尽快换房。跨年旺季房源紧，越早 request 越好。</li>
    </ul>
  </div>
</details>
<details class="tip">
  <summary>🌦️ 天气与 Plan B（实时看「天气」Tab）</summary>
  <div class="tip-body">
    <p>实时数值以「天气」Tab 为准；12/28 参考：12/31 约 24–31°C、1/1 约 24–32°C、1/2 约 24–31°C，三天都有分散阵雨。正值东北季风季，常见“上午还行、午后到晚上短时大雨”。</p>
    <p><b>实时天气：</b>顶部、每个日行程 Tab 和「天气」Tab 会实时拉取 Open-Meteo（每 10 分钟刷新）：香港 / 亚庇 / 海岛三地当前天气、当天 24 小时降雨概率、15 分钟降水、行程时段表；地图右上角「雨雷达」可看 RainViewer 回波（过去约 2 小时，覆盖有限）。预报不是官方预警。</p>
    <ul>
      <li><b>日落看不到：</b>1/1 跳岛回来 17:10 再去丹绒亚路；或酒店 25F 天台/海滨长廊看晚霞。</li>
      <li><b>1/1 停航：</b>沙巴州博物馆 + Suria Sabah/Imago + 按摩 + 海鲜；晚上夜市照逛。</li>
      <li><b>12/31 下午下雨：</b>把 Tanjung Aru 换成 Suria Sabah / 博物馆，晚上按原计划去敬文。</li>
    </ul>
  </div>
</details>
<details class="tip">
  <summary>🚕 交通与打车</summary>
  <div class="tip-body">
    <ul>
      <li>机场 ↔ 酒店：Grab 约 15 分钟、RM20–30；按指示牌到 Grab 上车点，别坐拉客黑车。</li>
      <li>酒店 → South Jetty：步行 8–10 分钟；Grab 搜 <b>“South Jetty, Kota Kinabalu Port”</b>，不要搜旧 Jesselton Point。</li>
      <li>酒店 → 丹绒亚路 RM15–20；→ 水上清真寺 RM12–18；→ Imago RM8–12；→ Sri Kepayan 约 RM15–20。</li>
      <li>亚庇与北京同 UTC+8，没时差；插座英标三孔（Type G）。</li>
    </ul>
  </div>
</details>
<details class="tip">
  <summary>🕌 水上清真寺</summary>
  <div class="tip-body">
    <ul>
      <li>周六–周四开放，<b>周五不对游客开放</b>；所以排在 1/2 周六早上。</li>
      <li>参观时段约 08:00–12:00、14:00–15:30、16:00–17:00；门票约 RM5，租袍 RM5–10。</li>
      <li>进入要登记、着装保守（覆盖肩膀和腿）；不进入礼拜区、不喧哗。</li>
    </ul>
  </div>
</details>
<details class="tip">
  <summary>🏝️ 跳岛与安全</summary>
  <div class="tip-body">
    <ul>
      <li>推荐 <b>Sapi + Manukan 双岛</b>：船票约 RM48–58/人（含往返船 + 救生衣），海洋公园保护费另付约 RM25/人（国际游客）；浮潜装备可租。</li>
      <li>码头柜台买票，入口拉客的不用理会；记下返程班次、拍下时刻表。</li>
      <li>上午海面更稳，下午易起浪；15:00 前返程，别等最后一班。</li>
      <li>浮潜全程穿救生衣，不踩珊瑚、不喂鱼；现金和护照放酒店保险箱。</li>
    </ul>
  </div>
</details>
<details class="tip">
  <summary>🍽️ 点单与避雷</summary>
  <div class="tip-body">
    <ul>
      <li>海鲜按重量计价，点单前确认<b>重量、做法、价格</b>；部分餐厅收 10% 服务费 + 6% SST。</li>
      <li>笔记口味有分歧：怡丰（叻沙 vs 吐司）、莎莎（咸蛋黄鱿鱼/花螺 vs 奶油虾/皮皮虾）、加雅椰（不如预期）、天桥下榴莲（品质与真假）。按自己口味取舍。</li>
      <li>跨年/元旦部分老店可能休息；先看 Google Maps 营业状态或打电话。</li>
      <li>海鲜餐厅晚市人多，跨年夜/1/1 建议提前订位；敬文、食全食美、莎莎都可电话确认。</li>
    </ul>
  </div>
</details>
<details class="tip">
  <summary>📝 笔记店名纠正（防搜不到）</summary>
  <div class="tip-body">
    <ul>
      <li>四天堂 / 刺天堂 → <b>刺天堂 KK Durian Paradise</b>（South Jetty 底层）</li>
      <li>京纳巴鲁 → <b>京那巴鲁咖啡店 Kedai Kopi Kinabalu</b>（57 Jalan Pantai）</li>
      <li>红金买 → <b>洪金买饭店 Ang Restaurant</b></li>
      <li>静闻 / 静文 → <b>敬文茶餐室 Leslie Cafe</b>（Sri Kepayan）</li>
      <li>富源 / 复原 → <b>富源茶餐厅 Fook Yuen</b>（69 Jalan Gaya）</li>
      <li>怡丰乐沙 / 乐山 → <b>怡丰茶室 Yee Fung Laksa</b></li>
      <li>加雅椰 / 家雅椰 → <b>加雅椰 Gaya Coconut Shake</b></li>
      <li>十全十美 → <b>食全食美大排档 Hilltop Restaurant</b>（周一休）</li>
      <li>金朝 → <b>金潮海鲜楼（新金潮 / New Golden Kitchen）</b>（Sri Kepayan；强烈推荐‼️ 奶油虾、蛋黄蟹、炒饭、豆腐、苹果汁、奶茶）</li>
      <li>四十八街兄弟会 → <b>48 Street Brothers</b>（48 Jalan Pantai）</li>
      <li>Boring nose → 疑为 <b>Borenos Fried Chicken</b>（已在地图标注，属推断）</li>
      <li>悠悠奶茶 → 疑为本地连锁 <b>YOYO</b>（Plaza Juta / Lintas，市中心无店，时间紧可略过）</li>
    </ul>
  </div>
</details>
<details class="tip">
  <summary>ℹ️ 时效、来源与版权</summary>
  <div class="tip-body">
    <p>信息核实于 2026-12-28；营业时间、价格、菜单和跨年安排都可能临时调整，以现场和商家为准。</p>
    <p>来源：你提供的两篇小红书笔记；<a href="https://all.accor.com/hotel/9416/index.en.shtml" target="_blank" rel="noopener">Accor 酒店页</a>、<a href="https://jesseltonpoint.com.my/zh/news/" target="_blank" rel="noopener">Jesselton Point 官方公告</a>、<a href="https://sabahtourism.com/article/gaya-street-the-sensational-weekend-street/" target="_blank" rel="noopener">Sabah Tourism 加雅街</a>、<a href="https://sabahtourism.com/destination/city-mosque/?locale=zh_cn" target="_blank" rel="noopener">城市清真寺参观须知</a>、<a href="https://www.met.gov.my/data/climate/tinjauancuacajangkapanjang_en.pdf" target="_blank" rel="noopener">MetMalaysia 长期天气展望</a>、<a href="https://www.tiempo.es/el-tiempo/para-16-dias/malasia-kota_kinabalu-my0sa0002.html" target="_blank" rel="noopener">亚庇 16 天预报</a>。</p>
    <p>底图可在 <b>Google / 高德 / OSM / 卫星</b> 之间切换（地图左上角标题下方）。Google 在国内可能加载失败，会自动切到高德；高德海外底图/定位可能有少量偏移，导航请以气泡里的 Google / 高德链接为准。地图点位为旅行示意。底图 © OpenStreetMap contributors、Google、高德、Esri，各有版权。</p>
  </div>
</details>
`;

const PHOTO_HTML = `
<div class="photo-lead"><b>拍照参考</b> · 小红书图片不复制进页面；点下面的搜索链接看原帖和图片（可能要登录）。每个机位给了多个入口。</div>
<div class="photo-note"><b>富士滤镜：</b>如果你说的 NC 是 Classic Negative（经典负片）：适合街拍、阴天、老店，低饱和、阴影偏青；亚庇日落、海岛想拍橙粉/蓝绿，建议改用 Standard/Provia/Astia，或用 NC 后期。另两个滤镜叫什么、是富士机身还是 R7？发我我再补一份三滤镜使用表。R7 本身不能直接导入富士 NC，只能靠 Picture Style/后期模拟。</div>
<div class="success-box">
  <div class="success-kicker">HONG KONG · 维港限定</div>
  <h2>💰 成功人士三件套</h2>
  <div class="success-slogan">背景一样，钱途无量。<br>姿势一样，成功一半。<br>手一握，财气报到。</div>
  <div class="success-grid">
    <div class="success-card">
      <div class="success-no">①</div>
      <h3>指定发财</h3>
      <div class="success-star">郑裕玲掌印</div>
      <p>一阳指，指向维港：这里、那里，全都是我的。</p>
      <div class="success-pose">动作：站在栏杆前，食指向前指；眼神要像刚买下中环。</div>
      <a href="${xhsSearch('郑裕玲 掌印 打卡')}" target="_blank" rel="noopener">小红书 · 指定发财 ↗</a>
    </div>
    <div class="success-card">
      <div class="success-no">②</div>
      <h3>握住财富</h3>
      <div class="success-star">叶德娴掌印</div>
      <p>和叶德娴掌印握个手，镜头低一点，把手、掌印和海面一起拍进去。握住财富，不要放。</p>
      <div class="success-pose">动作：双手交握／单手握掌印；笑容含蓄一点，像刚收到股息。</div>
      <a href="${xhsSearch('叶德娴 掌印 打卡')}" target="_blank" rel="noopener">小红书 · 握住财富 ↗</a>
    </div>
    <div class="success-card">
      <div class="success-no">③</div>
      <h3>财向我来</h3>
      <div class="success-star">张学友掌印</div>
      <p>向维港招手：“过来吧，财运。”笑着拍，最重要够招积。</p>
      <div class="success-pose">动作：站在掌印旁，单手挥手；连拍几张，选最招积那张。</div>
      <a href="${xhsSearch('张学友 掌印 打卡')}" target="_blank" rel="noopener">小红书 · 财向我来 ↗</a>
    </div>
  </div>
  <div class="success-route">
    <p><b>路线：</b>星光大道 K11 Musea 对出海旁；① 和 ③ 很近，② 要沿星光大道向东走约 400–500 米。</p>
    <p><b>怎么去：</b>尖东站 J 出口／尖沙咀站 L6 出口，走到海边。</p>
    <p><b>时间：</b>拍齐三张预留 45–60 分钟；D0 16:40 要回码头，想拍就把海港城购物缩短到约 1.5 小时，或只拍 ①+③。</p>
  </div>
  <div class="success-tips">
    <p><b>港风拍法：</b>背景一致朝维港；竖幅 4:5；35–50mm；f/4–5.6；1/500；ISO 100–200。黄昏／蓝调最出片；排队先看别人怎么摆。</p>
    <p><b>李嘉诚同款：</b>网民把李嘉诚的挥手、指点、握手三个动作，变成“成功人士三件套”；这页只做文字和链接，不直接搬图。</p>
  </div>
  <div class="success-links">
    <b>李嘉诚同款高清原图（公开原帖）：</b>
    <a href="https://m.mafengwo.cn/mweng/wengdetailssr/weng?id=1813157786594759" target="_blank" rel="noopener">马蜂窝原帖</a> ·
    <a href="http://live.16fan.com/info/613936.html" target="_blank" rel="noopener">16fan 原帖</a> ·
    <a href="http://mp.weixin.qq.com/s?__biz=MzYzODA5OTE3Mw==&mid=2247485750&idx=1&sn=e5e86175433ed88d5fe8cf045b826e33" target="_blank" rel="noopener">公众号图文</a>
    <br><b>掌印官方资料：</b>
    <a href="https://www.avenueofstars.com.hk/en/ms-dodo-cheng-yu-ling/" target="_blank" rel="noopener">郑裕玲</a> ·
    <a href="https://www.avenueofstars.com.hk/en/ms-deanie-ip-tak-han/?id=71" target="_blank" rel="noopener">叶德娴</a> ·
    <a href="https://www.avenueofstars.com.hk/en/mr-jacky-cheung/" target="_blank" rel="noopener">张学友</a>
    <br><b>掌印照片（Wikimedia，需按授权标示）：</b>
    <a href="https://commons.wikimedia.org/wiki/File:Jacky_Cheung,_Avenue_of_Stars.JPG" target="_blank" rel="noopener">张学友掌印照</a> ·
    <a href="https://commons.wikimedia.org/wiki/File:Avenue_of_Stars_(Deanie_Ip).jpg" target="_blank" rel="noopener">叶德娴掌印照</a>
  </div>
</div>
<div class="photo-cards">
  <div class="photo-card">
    <h3>丹绒亚路 · 日落</h3>
    <p>背影看海、手捧太阳、椰林长椅、走向海里、剪影。</p>
    <div class="photo-links">
      <a href="${xhsSearch('丹绒亚路 日落 拍照')}" target="_blank" rel="noopener">日落人像 ↗</a>
      <a href="${xhsSearch('亚庇 日落 剪影')}" target="_blank" rel="noopener">剪影姿势 ↗</a>
      <a href="${xhsSearch('亚庇 日落 情侣 拍照')}" target="_blank" rel="noopener">情侣拍照 ↗</a>
    </div>
  </div>
  <div class="photo-card">
    <h3>沙比 / 马努干 · 跳岛</h3>
    <p>沙滩秋千、栈桥、走向海里回头、浮潜面镜、椰树下坐姿。</p>
    <div class="photo-links">
      <a href="${xhsSearch('沙比岛 拍照')}" target="_blank" rel="noopener">沙比岛 ↗</a>
      <a href="${xhsSearch('马努干岛 拍照')}" target="_blank" rel="noopener">马努干岛 ↗</a>
      <a href="${xhsSearch('亚庇 跳岛 穿搭')}" target="_blank" rel="noopener">跳岛穿搭 ↗</a>
    </div>
  </div>
  <div class="photo-card">
    <h3>水上清真寺 · D3</h3>
    <p>对称倒影、侧身回眸、长裙/披肩、手扶头巾；早上或傍晚光更柔。</p>
    <div class="photo-links">
      <a href="${xhsSearch('水上清真寺 拍照')}" target="_blank" rel="noopener">清真寺拍照 ↗</a>
      <a href="${xhsSearch('亚庇 清真寺 机位')}" target="_blank" rel="noopener">对称机位 ↗</a>
      <a href="${xhsSearch('清真寺 穿搭 拍照')}" target="_blank" rel="noopener">穿搭 ↗</a>
    </div>
  </div>
  <div class="photo-card">
    <h3>加雅街 · D1/D2</h3>
    <p>涂鸦墙前走路、蓝色银行喷泉、黄色 Maybank、彩虹墙、过马路抓拍。</p>
    <div class="photo-links">
      <a href="${xhsSearch('亚庇 加雅街 拍照')}" target="_blank" rel="noopener">加雅街街拍 ↗</a>
      <a href="${xhsSearch('亚庇 涂鸦墙 拍照')}" target="_blank" rel="noopener">涂鸦墙 ↗</a>
      <a href="${xhsSearch('亚庇 蓝色银行 拍照')}" target="_blank" rel="noopener">蓝色银行 ↗</a>
    </div>
  </div>
  <div class="photo-card">
    <h3>亚庇海滨 · 傍晚</h3>
    <p>坐堤岸、逆光背影、情侣并排、等日落后的蓝调时刻。</p>
    <div class="photo-links">
      <a href="${xhsSearch('亚庇 海滨 拍照')}" target="_blank" rel="noopener">海滨人像 ↗</a>
      <a href="${xhsSearch('亚庇 海滨 剪影')}" target="_blank" rel="noopener">逆光剪影 ↗</a>
    </div>
  </div>
  <div class="photo-card">
    <h3>香港 · D0</h3>
    <p>太平山、文武庙、中环天星码头、海港城/海运大厦、大馆、中环街市、尖沙咀海滨。D0 地图红色「拍」是额外拍照点，不在主路线。</p>
    <div class="photo-links">
      <a href="${xhsSearch('太平山 拍照')}" target="_blank" rel="noopener">太平山 ↗</a>
      <a href="${xhsSearch('海运大厦 拍照')}" target="_blank" rel="noopener">海运大厦 ↗</a>
      <a href="${xhsSearch('大馆 拍照')}" target="_blank" rel="noopener">大馆 ↗</a>
      <a href="${xhsSearch('中环街市 拍照')}" target="_blank" rel="noopener">中环街市 ↗</a>
      <a href="${xhsSearch('文武庙 拍照')}" target="_blank" rel="noopener">文武庙 ↗</a>
      <a href="${xhsSearch('中环天星码头 拍照')}" target="_blank" rel="noopener">天星码头 ↗</a>
      <a href="${xhsSearch('尖沙咀海滨 拍照')}" target="_blank" rel="noopener">尖沙咀海滨 ↗</a>
    </div>
  </div>
</div>

<div class="photo-section-title">R7 + Sigma 18–50｜按天气和场景</div>
<div class="photo-note">R7 是 APS-C 1.6×：18–50mm ≈ 29–80mm。人像用 35–50mm（f/2.8），环境人像用 18–24mm（f/4–5.6）。镜头无防抖，靠机身 IBIS；拍人快门不低于 1/250。</div>
<div class="photo-note"><b>档位：</b>默认 <b>Av + Auto ISO</b>；日落/逆光/夜市用 <b>M + Auto ISO</b>；跳跃/泼水用 <b>Tv + Auto ISO</b>。不建议全程 M。</div>
<div class="photo-table-wrap">
<table class="photo-table">
  <thead>
    <tr><th>天气 / 场景</th><th>档位</th><th>光圈</th><th>快门</th><th>ISO</th><th>要点</th></tr>
  </thead>
  <tbody>
    <tr><td>晴天 · 海边/清真寺</td><td>Av</td><td>f/4–5.6</td><td>1/1000–1/2000</td><td>100–200</td><td>CPL；脸放阴影/反光板；EV -0.3；想 f/2.8 加 ND</td></tr>
    <tr><td>多云 / 阴天</td><td>Av</td><td>f/2.8–4</td><td>≥1/250</td><td>Auto 400–800</td><td>EV +0.3–+0.7；35–50mm；注意背景别太乱</td></tr>
    <tr><td>阵雨 / 雨后</td><td>M + Auto ISO</td><td>f/2.8</td><td>1/500</td><td>Auto 400–1600</td><td>防雨罩；EV -0.3；别在沙滩换镜头</td></tr>
    <tr><td>日落 / 逆光</td><td>M + Auto ISO</td><td>f/2.8–4</td><td>1/500</td><td>100–400</td><td>天空测光；剪影 -0.7~-1；脸部补光；WB 5600K</td></tr>
    <tr><td>夜市 / 低光</td><td>M + Auto ISO</td><td>f/2.8</td><td>1/160–1/250</td><td>1600–6400</td><td>人眼 AF；不要慢于 1/125；带外闪更好</td></tr>
    <tr><td>室内 / 商场</td><td>Av</td><td>f/2.8</td><td>≥1/125</td><td>800–3200</td><td>WB Auto；35–50mm；避开顶灯直射</td></tr>
  </tbody>
</table>
</div>
<div class="photo-settings">
  <p><b>行程对应：</b>D0 香港街拍 → Av f/2.8–4；D1 日落 → M；D2 海岛 → Av f/5.6 + CPL；D2 夜市 → M f/2.8 1/160–1/250；D3 清真寺 → Av f/5.6 早上。</p>
  <p><b>对焦/连拍：</b>人眼识别 + 追踪；摆拍 One Shot，走路/跳跃 Servo；跳跃用 15fps 机械或 30fps 电子（注意滚动快门）。R7 无内置闪光灯，逆光人像带反光板/外闪。</p>
  <p><b>色彩/文件：</b>RAW+JPEG；白平衡 5500K（日落 5600K，夜市 Auto）；Picture Style 人像；自动 ISO 上限设 6400；拍人最小快门设 1/250。</p>
  <p><b>镜头/防护：</b>18–50 f/2.8 只有卡口密封，不到防雨级别；海边/雨天用防雨罩。55mm CPL/ND；别在沙滩换镜头；从空调房出门先让器材回温。</p>
</div>
<div class="photo-refs"><b>其他公开参考：</b>
  <a href="https://tw.trip.com/moments/detail/kota-kinabalu-583-139122831/#1" target="_blank" rel="noopener">丹绒亚路日落</a> ·
  <a href="https://tw.trip.com/moments/detail/kota-kinabalu-583-145609178/#1" target="_blank" rel="noopener">加雅街壁画路线</a> ·
  <a href="http://mp.weixin.qq.com/s?__biz=Mzk3NTk1MjU1NA==&mid=2247492755&idx=1&sn=686703ce93a0a58b774aa5796a6a47a6#1" target="_blank" rel="noopener">沙巴 4 个机位</a>
</div>
`;

window.POIS = POIS;
window.DAYS = DAYS;
window.FOOD_GROUPS = FOOD_GROUPS;
window.TIPS_HTML = TIPS_HTML;
window.PHOTO_HTML = PHOTO_HTML;
