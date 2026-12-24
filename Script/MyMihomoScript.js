/**
 * mihomo配置覆写脚本（全量版 · 故障转移增强）
 * 原作者：AIsouler
 * 源仓库：https://github.com/AIsouler/MyClash
 * 友情推荐，非常好用、省电且内存占用低的代理软件：https://github.com/appshubcc/Bettbox
 *
 * ==================================================================
 * 基线：AIsouler/MyClash 上游原版
 * 本版主线：加故障转移、修原版已有的几处 bug，并做局域网共享安全控制。
 * 已同步上游后续提交（含链式代理默认关闭、地区开关、Reddit/韩国组、DNS 重构等）。
 *
 * ------------------------------------------------------------------
 * 同步记录（fork: alshbcd/MyClash-Smart  ←→  上游: AIsouler/MyClash）
 *   同步基准（fork 自身锚点）：170f615420e18d506d5e5f944e5dc110c2b2a359
 *     └─ "feat: 补充Claude第三方组件域名"（2026-11-01）
 *   已同步上游至（upstream/main HEAD）：b4311ed7 （b4311ed77187d548beb19206734168eb15356e47）
 *   第 1 轮（2026-11-04，锚点后 7 个提交）：
 *     · 6bc887c8 代理 IP 规则延后拼接（functionalIpRules）
 *     · e0eb0da3 恢复链式代理（默认关闭）
 *     · a65d318a QUIC 改用 geolocation-!cn、移除 cn_additional
 *     · cbbbd20  调整漏网之鱼节点（仅 Config，未触及脚本）
 *     · 1aced699 fakeip-filter 改用 cn 列表
 *     · b9bd75e1 调整屏蔽 quic 规则
 *     · 43e4cdb  清理测试用例（仅 Test，未触及脚本）
 *   第 2 轮（2026-11-10，锚点后 4 个提交，合至 4a8f619）：
 *     · b0ea9e4  预编译域名/hosts 匹配索引、开关改名、default-selected 校验
 *     · feb68ce  CDN 切换 fastly.jsdelivr.net
 *     · 633f54c  Emby 改 bett-rules，移除 emos 与进程规则
 *     · 4a8f619  移除 main 中 proxy-providers 校验
 *   第 3 轮（2026-12-24，4a8f619 → b4311ed7，共 53 个提交：35 个改脚本 + 18 个未直接改脚本）：
 *     35 个改 Script/mihomoScript.js 提交（全量合入，冲突按下方保留约定处理）：
 *     · 4861619b perf: 调整参数和规则
 *     · 0951a932 perf: 放宽节点域名改写条件
 *     · f888a03f feat: 移除部分规则
 *     · 7a33ff82 perf: 调整部分参数顺序，方便查看运行时配置
 *     · 5d3072d8 feat(rules): 新增 games_download_cn、nvidia_cn 直连规则
 *     · 59ddac41 feat: 补充公共DNS过滤项 #80
 *     · 80c57476 perf: 调整部分参数和配置
 *     · f249621d perf: 优化DNS处理
 *     · c5dabbcd perf: 优化DNS处理
 *     · 2a2a9bed feat: 全量版新增 Reddit 策略组
 *     · 5a4e218c feat: 支持自定义是否启用地区组
 *     · da5fa824 feat: 全量版脚本新增韩国地区组，默认不启用
 *     · 94d3dd7f chore: 调整格式化
 *     · 9ad900d0 perf: 合并节点域名策略改用 . 后缀，避免覆盖后缀本身
 *     · c8b252db chore: 移除冗余代码
 *     · c112deb4 perf: 合并重复逻辑，调整测试
 *     · aaed4a3e feat(mihomo): add congestion-controller: 'bbr3' #81
 *     · 6cb6085b perf: 移除某些过滤词
 *     · a5de67b3 feat: 低倍率节点识别新增“实验性”关键词
 *     · 5149edf7 docs: 为 NETWORK,UDP,REJECT 规则补充说明注释
 *     · c1f7bb80 feat(region): 地区组默认选择自动选择
 *     · bb42e6b4 refactor(dns): 精简本地监听判定函数
 *     · 3559d6a0 fix(script): 严格校验 IP 地址并修复 DNS 边界处理
 *     · a924eb3b refactor(script): 统一地区开关语义并复用节点匹配缓存
 *     · 2b4815d4 refactor(script): 统一函数与常量命名
 *     · 15cc30bc refactor(script): 拆分公共 DNS 名单为 IP 与关键字
 *     · 7ff107c4 refactor(script): 统一脚本命名并补充命名规范
 *     · b98cf3de chore(rules): 移除 fsend.cn 等三条直连规则
 *     · edcab728 feat: 过滤 dns 类型节点并统一 exclude-type 为小写
 *     · 18e2950e fix(script): 完善回环地址识别并补充单元测试
 *     · 8194122d refactor(script): 抽离 isCommonDns 并过滤本地回环地址
 *     · d7145721 docs: 为函数补充 JSDoc 参数注释并写入注释规范
 *     · 1dca9ada chore: 测试链接统一更换为 https://captive.apple.com
 *     · dd58a504 refactor: 移除所有负载均衡策略组
 *     · b4311ed7 feat: 分流组域名规则写入 nameserver-policy 并移除 douyin 规则
 *     18 个未直接改 Script/mihomoScript.js 提交（Concord 分支脚本/精简版改名/测试/文档，本文件无需改动）：
 *       · 15228ca6 feat: 新增 Concord 内核适配的脚本与配置；c8cd892d docs: 补充 FlClash（Concord 内核）使用说明并更新 README；bdb860c8 fix: 消除 concord 配置在 FlClash 中的未知键告警；8159f46b docs: 调整 FlClash 文档章节顺序，用法前置；f7eb230c refactor: 移除仅用于挂载锚点的顶层容器键；858e336f feat: concord 增加 bind-address；e567486d feat(concord): 移除 tun.stack；e8fd17e3 fix: 流程图渲染丢失字数；304a5a03 feat(concord): TUN 拥塞控制改用 bbr，按兼容性文档重写说明；a01da531 refactor(concord): 移除 Bettbox 图形化适配；62db8e05 test: concord 脚本复用 mihomo 的 Node 测试并纳入 QuickJS 验证；2cdb4d88 docs: README 补充 DNS 与 hosts 处理流程链接；bfb1913d feat(concord): 地区组嵌套智能选择（Smart）策略组并新增 Smart 图标；2de9a52f test(dns): 补充 dns_test 七组 DNS 与 hosts 场景集成测试；613ff807 feat(concord): 地区组默认选择智能选择并移除 policy-priority 参数；9fbf8ce8 refactor(script): 精简版脚本改名为 mihomoScriptLite；13ced16d feat(concord): 过滤 tailscale 类型节点；bba59ed8 feat(concord): 新增智能选择基础组并用于极简分流模式
 *   开关改名处理：双键兼容（新键优先、旧键兜底，见 normalizeRenamedOptions）
 *   内部命名：已全部跟随上游统一改名（customizeProxies→customProxyConfigs、createRegionGroup→createNodeGroup 等）
 *   负载均衡：按上游 dd58a504 移除（经用户确认）
 *   冲突保留（fork 铁律优先，未采用上游对应改动）：
 *     · groupBaseOption 探活参数与 URL（interval:300 / timeout:6000 / success.html / expected-status:'200'），
 *       未采用上游 timeout:5000、captive.apple.com 及 urlTestBaseOption 的 interval:600；fork fallback 结构保持 3 组
 *     · tun.stack 保留 'gvisor'（叠加了上游新增的 'congestion-controller':'bbr3'）
 *     · allowLan / lanAuthentication 局域网安全开关与鉴权校验保留（默认 allow-lan:false）
 *     · reservedNames 防重名、GLOBAL 精简、极简模式 defaultAutoSelectGroup 常测、双键兼容均保留
 *   同步日期：2026-12-24
 *   约定：仅同步 Script/mihomoScript.js，不动 Config/测试/文档；
 *         故障转移增强与 7 个 bug 修复一律以本 fork 为准、不被覆盖。
 * ------------------------------------------------------------------
 *
 * 一、故障转移结构（地区级独立 fallback）
 *
 *   地区（select）
 *   ├─ 地区-自动选择（url-test）  按延迟挑
 *   ├─ 地区-故障转移（fallback）  按顺序兜底
 *   └─ 地区下的真实节点
 *
 *   默认代理-故障转移（fallback）  成员是各地区-故障转移组，负责跨地区降级
 *   极简模式下没地区组，它退化为全部裸节点，不会变成空组
 *
 * 二、故障转移的关键参数
 *
 *   fallbackCheckInterval  = 10  探活间隔（秒）
 *   fallbackMaxFailedTimes = 2   连续拨号失败几次后强制复查
 *   从「节点挂掉」到「新连接绕开它」最坏一个 interval（10s）。
 *   注意不是 10 × 2：max-failed-times 统计的是真实拨号失败，作用只是提前触发复查，
 *   探活本身一次失败就判死（详见下面两个常量的注释）。
 *   10s 只适合少量节点（≤10 个）。单轮耗时 = ceil(节点数/10) × 6s，
 *   节点涨到 11 个以上就必须把 interval 调回 20 以上，否则 tick 会撞车。
 *
 * 三、原版的 bug（都已修）
 *
 *   1. groupBaseOption 缺 expected-status。默认值是 '*'，表示不限状态码，
 *      节点返回 403/451/502 这类「TCP 通但服务不可用」也会被判健康，
 *      故障转移就永远不会触发。已补 '200'。
 *   2. tun.stack 写的是 'mips'，不是合法值。mihomo 只认 system / gvisor / mixed，
 *      非法值会被静默回落到 gvisor——不报错，但你以为在用的配置其实没生效。
 *      已改成显式的 'gvisor'。
 *   3. default-selected 硬编码地区名（AI → 美国、PayPal → 美国、Patreon → 香港）。
 *      订阅里没有对应地区时 mihomo 不报错，只在启动日志里刷警告。
 *      现在先校验目标存在，不存在就不写这个字段。
 *   4. GLOBAL 把所有分流组都铺进去，成员 30 多个，客户端里翻不到底。
 *      而 rule 模式下它只在手动切全局模式时才用得到。已精简为
 *      「默认代理 + 自建 + 直连 + 各地区组」。
 *   5. 极简模式和非极简模式各写了一套 fallback 逻辑（原版没有 fallback，
 *      是后来加的），靠 if 块内的 const 遮蔽外层变量，不报错但纯冗余。
 *      已合并成一份。
 *   6. 「故障转移」不在 baseGroups 里，policyGroupOptions 就扫不到它，
 *      用户在 Bettbox 面板里看不到这个开关。已在末尾手动追加。
 *   7. 节点名与策略组名/内置出站同名时会整份配置加载失败（内核报 duplicate name，
 *      或者成员按名字查到策略组后 proxyGroupsDagSort 判出环）。节点名不可控，
 *      已加保留名清单，冲突节点自动加「(节点)」后缀。
 * ==================================================================
 */

// --- 静态配置区域 ---

// 适配 Bettbox 自定义配置参数
const Compatible_With_Bettbox = { ruleOptionsEnable: true };

/**
 * 自定义配置选项
 * true = 启用
 * false = 禁用
 */
const ruleOptionsEnable = {
  // 基础策略组
  手动选择: true, // 是否启用手动选择策略组
  自动选择: true, // 是否启用自动选择策略组
  故障转移: true, // 是否启用各地区独立的故障转移策略组

  // 以下为分流策略配置
  FCM: true, // GoogleFCM服务
  YouTube: true, // YouTube视频平台
  Google: true, // Google服务
  AI: true, // 国外AI服务
  GitHub: true, // GitHub代码托管平台
  Microsoft: true, // Microsoft服务
  Apple: true, // Apple服务
  Telegram: true, // Telegram通讯软件
  Steam: true, // Steam游戏平台
  TikTok: true, // TikTok视频平台
  Twitter: true, // Twitter社交平台
  Reddit: true, // Reddit论坛
  Meta: true, // Meta服务
  Line: true, // Line通讯软件
  Netflix: true, // Netflix视频平台
  Emby: true, // Emby媒体服务
  PikPak: true, // PikPak网盘服务
  Spotify: true, // Spotify音乐服务
  Crypto: true, // 加密货币相关服务
  PayPal: true, // PayPal支付服务
  Patreon: true, // Patreon创作者赞助平台
  EHentai: true, // E-Hentai网站
  AdBlock: true, // 广告拦截

  // 地区策略组
  香港: true, // 香港地区策略组
  日本: true, // 日本地区策略组
  美国: true, // 美国地区策略组
  新加坡: true, // 新加坡地区策略组
  台湾: true, // 台湾地区策略组
  韩国: false, // 韩国地区策略组

  // 以下为非分流策略配置
  极简国内外分流模式: false, // 是否启用极简国内外分流模式（旧键「极简模式」仍兼容）
  生成地区自动选择组: true, // 是否生成地区自动选择策略组
  隐藏地区手动选择组: false, // 是否隐藏地区手动选择策略组
  生成高低倍率组: true, // 是否生成低倍率/高倍率策略组（旧键「生成倍率组」仍兼容）
  生成家宽节点组: true, // 是否生成家宽（住宅/原生 IP）节点策略组
  分流组添加所有节点: false, // 是否为分流策略组添加所有节点
  过滤低倍率节点: false, // 是否过滤低倍率节点
  过滤高倍率节点: false, // 是否过滤高倍率节点
  过滤非地区节点: true, // 是否过滤非地区节点
  屏蔽代理QUIC流量: false, // 是否屏蔽非国内目标的 QUIC 流量（旧键「屏蔽国外QUIC」仍兼容）
  代理IPV4优先: false, // 是否将订阅节点统一为 IPv4 优先（与“代理IPV6优先”同时开启时不生效）
  代理IPV6优先: false, // 是否将订阅节点统一为 IPv6 优先（与“代理IPV4优先”同时开启时不生效）
  链式代理: false, // 是否启用链式代理（自定义节点作为落地节点，经“链式中转”策略组中转）
};

/**
 * 兼容上游开关改名（b0ea9e4）：Bettbox 的自定义配置仍可能按旧键注入。
 * 用 setter 记录「新键是否被外部显式设置」，保证新键优先；
 * 仅在新键未被显式设置、而旧键有值时，才把旧键的值兜底到新键。
 */
const renamedOptionAliases = [
  ['极简国内外分流模式', '极简模式', false],
  ['生成高低倍率组', '生成倍率组', true],
  ['屏蔽代理QUIC流量', '屏蔽国外QUIC', false],
];
const explicitlySetOptionKeys = new Set();
for (const [newKey] of renamedOptionAliases) {
  let value = ruleOptionsEnable[newKey];
  Object.defineProperty(ruleOptionsEnable, newKey, {
    configurable: true,
    enumerable: true,
    get: () => value,
    set: (v) => {
      value = v;
      explicitlySetOptionKeys.add(newKey);
    },
  });
}

function normalizeRenamedOptions() {
  for (const [newKey, oldKey, defaultValue] of renamedOptionAliases) {
    if (explicitlySetOptionKeys.has(newKey)) continue; // 新键已被外部显式设置，优先
    const legacy = ruleOptionsEnable[oldKey];
    if (legacy !== undefined) {
      ruleOptionsEnable[newKey] = legacy; // 旧键兜底
    } else if (ruleOptionsEnable[newKey] === undefined) {
      // 极端形态：外部整体替换配置对象、新键根本不存在时补回默认值，
      // 否则「生成高低倍率组」(默认 true) 会是 undefined，倍率组会静默消失。
      ruleOptionsEnable[newKey] = defaultValue;
    } else {
      continue;
    }
    // 上面是脚本内部迁移写入，会触发 setter；不能算「外部显式设置了新键」，
    // 否则同一上下文第二次调用 main() 时旧键兜底会失效。
    explicitlySetOptionKeys.delete(newKey);
  }
}

/**
 * 局域网共享开关
 *
 * false（当前）：内核只监听 127.0.0.1，本机以外的设备连不进来。
 *              此时 bind-address 会被内核直接忽略（listener.go 的 genAddr 在 allowLan
 *              为 false 时固定返回 127.0.0.1:port），认证也不会下发。
 * true：监听 0.0.0.0:7890，同一 WiFi 下的手机、电视、平板都能把你电脑当代理用。
 *       必须同时把下面的 lanAuthentication 改成真实账号密码，否则等于对所有人敞开。
 */
const allowLan = false;

/**
 * 局域网访问认证（只在 allowLan 为 true 时生效）
 *
 * 背景：allowLan 打开后监听 0.0.0.0:7890，不配 authentication 的话，
 * 同一 WiFi 下任何人扫到 7890 端口就能免费用你的订阅流量，你的机场流量会被别人跑光，
 * 排查时还看不到自己这边有任何异常。
 *
 * 格式：'用户名:密码'。可以写多个，客户端填任意一组都能通过。
 *      内核按「第一个冒号」切分（strings.Cut），所以密码里可以有冒号，用户名里不行。
 *
 * ⚠️ 把 allowLan 改成 true 之前，必须把 用户名/密码 换成你自己的。
 *    原样留着等于没设——这两个词是公开的默认值。
 *    改完记得同步到每台用这套代理的设备（手机/电视的代理设置里要填同样的账号密码），
 *    否则它们会连得上端口但代理不工作。
 *    密码建议只用字母和数字，避开 @ : / # ? 这些会跟 URI、YAML 打架的字符。
 */
const lanAuthentication = ['用户名:密码'];

// 定义前置规则
const prefixRules = [
  // 私有网络直连
  'RULE-SET,private,DIRECT',
  'RULE-SET,private_ip,DIRECT,no-resolve',

  // 国内直连
  'RULE-SET,geolocation-cn,直连',
  'RULE-SET,games_cn,直连', // 已包含 steam 下载域名
  'RULE-SET,games_download_cn,直连',
  'RULE-SET,synology,直连',
  'RULE-SET,nvidia_cn,直连',
  'RULE-SET,apple_cn,直连',
  'RULE-SET,microsoft_cn,直连',
];

// 此处添加自定义节点，填入下方[]内（可选，留空则不生成“自建节点”策略组）
// 自定义节点不参与节点过滤与 hosts 改写；与订阅节点（标准化后）重名时自动添加“自建-”前缀
// 示例：
// const customProxyConfigs = [
//   {
//     name: '自建-日本-01',
//     type: 'vmess',
//     server: '5.6.7.8',
//     port: 443,
//     uuid: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx',
//     alterId: 0,
//     cipher: 'auto',
//     tls: true,
//     servername: 'example.com',
//     network: 'ws',
//     'ws-opts': {
//       path: '/path',
//       headers: { Host: 'example.com' },
//     },
//   },
// ];
// 注：上游 7ff107c4 起将原 customizeProxies 数组改名为 customProxyConfigs（若此前手填过旧变量名，请把节点配置移到这里）
const customProxyConfigs = [];

// 链式代理启用时，自定义节点的 dialer-proxy 引用目标
const dialerProxyName = '链式中转';

// 定义全局排除节点的正则表达式，用于排除非地区节点
const excludeFilter =
  /群|返利|循环|官网|客服|网站|网址|获取|订阅|流量|到期|机场|下次|版本|官址|备用|过期|已用|联系|邮箱|工单|贩卖|通知|倒卖|防止|地址|频道|电报|无法|说明|提示|访问|支持|教程|关注|更新|作者|加入|超时|收藏|优惠|福利|邀请|好友|失联|选择|剩余|公益|发布|DIZTNA|通路|登录|禁止|定时|渠道|牢记|永久|余额|阁下|本站|刷新|导航|建议|重置|以下|过滤|⚠️|@|t\.me\/\+|\bexpire\b|\bhttps?:\/\/|\.com|\btraffic\b/iu;

// 屏蔽代理QUIC流量
const blockForeignQuicRules = [
  'AND,((NETWORK,UDP),(DST-PORT,443),(NOT,((OR,((RULE-SET,cn),(RULE-SET,cn_ip,no-resolve)))))),REJECT',
];

// 直连节点
const directProxies = [
  {
    name: '🇨🇳 直连 | 双栈',
    type: 'direct',
  },
  {
    name: '🇨🇳 直连 | IPv4优先',
    type: 'direct',
    'ip-version': 'ipv4-prefer',
  },
  {
    name: '🇨🇳 直连 | IPv6优先',
    type: 'direct',
    'ip-version': 'ipv6-prefer',
  },
  {
    name: '🇨🇳 直连 | 仅IPv4',
    type: 'direct',
    'ip-version': 'ipv4',
  },
  {
    name: '🇨🇳 直连 | 仅IPv6',
    type: 'direct',
    'ip-version': 'ipv6',
  },
];

// 图标 URL 公共前缀
const iconBaseUrl = 'https://fastly.jsdelivr.net/gh/AIsouler/MyClash@main/Icons/svg/';

// 规则集 URL 公共前缀
const ruleSetBaseUrl = 'https://fastly.jsdelivr.net/gh/appshubcc/bett-rules@meta/geo/';

// 定义地区策略组
const regionDefinitions = [
  {
    name: '香港',
    flag: '🇭🇰',
    regex: /🇭🇰|香港|(?<![A-Za-z])HKG?(?![A-Za-z])|hong\s*kong/i,
    icon: `${iconBaseUrl}HongKong.svg`,
  },
  {
    name: '日本',
    flag: '🇯🇵',
    regex: /🇯🇵|日本|东京|大阪|京都|(?<![A-Za-z])JPN?(?![A-Za-z])|japan/i,
    icon: `${iconBaseUrl}Japan.svg`,
  },
  {
    name: '美国',
    flag: '🇺🇸',
    regex:
      /🇺🇸|美国|纽约|洛杉矶|旧金山|芝加哥|休斯顿|迈阿密|西雅图|波士顿|华盛顿|拉斯维加斯|圣何塞|(?<![A-Za-z])USA?(?![A-Za-z])|america|united\s*states/i,
    icon: `${iconBaseUrl}America.svg`,
  },
  {
    name: '新加坡',
    flag: '🇸🇬',
    regex: /🇸🇬|新加坡|狮城|(?<![A-Za-z])SGP?(?![A-Za-z])|singapore/i,
    icon: `${iconBaseUrl}Singapore.svg`,
  },
  {
    name: '台湾',
    flag: '🇹🇼',
    regex: /🇹🇼|台湾|台北|高雄|(?<![A-Za-z])TWN?(?![A-Za-z])|taiwan/i,
    icon: `${iconBaseUrl}Taiwan.svg`,
  },
  {
    name: '韩国',
    flag: '🇰🇷',
    regex: /🇰🇷|韩国|南韩|首尔|釜山|(?<![A-Za-z])(?:KR|KOR)(?![A-Za-z])|korea|seoul/i,
    icon: `${iconBaseUrl}Korea.svg`,
  },
];

// 定义倍率策略组
const lowRateGroupName = '低倍率节点';
const highRateGroupName = '高倍率节点';

const rateNodeGroupDefinitions = [
  {
    name: lowRateGroupName,
    regex:
      /^(?!.*(?:剩|期)).*(?:(?<![\d.])0(\.[0-5]|[*×✕✖⨯⨉x倍]))|(?:[*×✕✖⨯⨉x]0)|^(?!.*(?:客户端|软件)).*下载|低倍|免费|实验性|(?<![A-Za-z])free(?![A-Za-z])/i,
    icon: `${iconBaseUrl}Available.svg`,
  },
  {
    name: highRateGroupName,
    regex:
      /(?:[*×✕✖⨯⨉x](?:[2-9]\d*|[1-9]\d+)(?:\.\d+)?)|(?:(?<![\d.])(?:[2-9]\d*|[1-9]\d+)(?:\.\d+)?(?:倍|[*×✕✖⨯⨉x]))/i,
    icon: `${iconBaseUrl}Airport.svg`,
  },
];

// 定义家宽（住宅/原生 IP）节点策略组
const homeGroupName = '家宽节点';

const homeNodeGroupDefinitions = [
  {
    name: homeGroupName,
    regex: /家宽|住宅|原生\s*IP|家庭宽带|\bISP\b|\bRES\b|residential/i,
    icon: `${iconBaseUrl}Home.svg`,
  },
];

// 全部策略组定义（地区 + 倍率 + 家宽），统一用于节点匹配与归类
const allNodeGroupDefinitions = [...regionDefinitions, ...rateNodeGroupDefinitions, ...homeNodeGroupDefinitions];

// Rule Providers 通用配置
const domainRuleProviderBase = {
  type: 'http',
  format: 'mrs',
  interval: 86400,
  behavior: 'domain',
};
const ipCidrRuleProviderBase = {
  type: 'http',
  format: 'mrs',
  interval: 86400,
  behavior: 'ipcidr',
};

// 定义基础 Rule Providers
const baseRuleProviders = {
  // --- 直连规则集 ---

  private: {
    ...domainRuleProviderBase,
    url: `${ruleSetBaseUrl}geosite/private.mrs`,
    path: './ruleset/private.mrs',
    'path-in-bundle': 'geo/geosite/private.mrs',
  },
  private_ip: {
    ...ipCidrRuleProviderBase,
    url: `${ruleSetBaseUrl}geoip/private.mrs`,
    path: './ruleset/private_ip.mrs',
    'path-in-bundle': 'geo/geoip/private.mrs',
  },
  games_cn: {
    ...domainRuleProviderBase,
    url: `${ruleSetBaseUrl}geosite/category-games@cn.mrs`,
    path: './ruleset/category-games@cn.mrs',
    'path-in-bundle': 'geo/geosite/category-games@cn.mrs',
  },
  games_download_cn: {
    ...domainRuleProviderBase,
    url: `${ruleSetBaseUrl}geosite/category-game-platforms-download@cn.mrs`,
    path: './ruleset/category-game-platforms-download@cn.mrs',
    'path-in-bundle': 'geo/geosite/category-game-platforms-download@cn.mrs',
  },
  synology: {
    ...domainRuleProviderBase,
    url: `${ruleSetBaseUrl}geosite/synology.mrs`,
    path: './ruleset/synology.mrs',
    'path-in-bundle': 'geo/geosite/synology.mrs',
  },
  nvidia_cn: {
    ...domainRuleProviderBase,
    url: `${ruleSetBaseUrl}geosite/nvidia@cn.mrs`,
    path: './ruleset/nvidia@cn.mrs',
    'path-in-bundle': 'geo/geosite/nvidia@cn.mrs',
  },
  apple_cn: {
    ...domainRuleProviderBase,
    url: `${ruleSetBaseUrl}geosite/apple@cn.mrs`,
    path: './ruleset/apple@cn.mrs',
    'path-in-bundle': 'geo/geosite/apple@cn.mrs',
  },
  microsoft_cn: {
    ...domainRuleProviderBase,
    url: `${ruleSetBaseUrl}geosite/microsoft@cn.mrs`,
    path: './ruleset/microsoft@cn.mrs',
    'path-in-bundle': 'geo/geosite/microsoft@cn.mrs',
  },
  'geolocation-cn': {
    ...domainRuleProviderBase,
    url: `${ruleSetBaseUrl}geosite/geolocation-cn.mrs`,
    path: './ruleset/geolocation-cn.mrs',
    'path-in-bundle': 'geo/geosite/geolocation-cn.mrs',
  },
  cn_ip: {
    ...ipCidrRuleProviderBase,
    url: `${ruleSetBaseUrl}geoip/cn.mrs`,
    path: './ruleset/cn_ip.mrs',
    'path-in-bundle': 'geo/geoip/cn.mrs',
  },

  // --- 代理规则集 ---

  'geolocation-!cn': {
    ...domainRuleProviderBase,
    url: `${ruleSetBaseUrl}geosite/geolocation-!cn.mrs`,
    path: './ruleset/geolocation-!cn.mrs',
    'path-in-bundle': 'geo/geosite/geolocation-!cn.mrs',
  },

  // --- 其他规则集 ---

  fakeip_filter: {
    ...domainRuleProviderBase,
    url: `${ruleSetBaseUrl}geosite/fakeip-filter.mrs`,
    path: './ruleset/fakeip-filter.mrs',
    'path-in-bundle': 'geo/geosite/fakeip-filter.mrs',
  },
  cn: {
    ...domainRuleProviderBase,
    url: `${ruleSetBaseUrl}geosite/cn.mrs`,
    path: './ruleset/cn.mrs',
    'path-in-bundle': 'geo/geosite/cn.mrs',
  },
};

// 策略组公共配置
// expected-status 必须设。默认值是 '*'（不限状态码），意味着节点返回 403/451/502
// 这类「域名被墙但 TCP 通」的响应也会被判成健康，故障转移就永远不触发，纯摆设。
// 实测探活地址 https://www.apple.com/library/test/success.html 返回 200，无重定向。
const groupBaseOption = {
  interval: 300,
  // 6000ms，不是内核默认的 5000。脚本开着 unified-delay，一次 URLTest 内部要发两次
  // 请求（第二次才是计入延迟的那次），而 timeout 卡的是整个 URLTest 的总时长，
  // 等于 6 秒要容下两轮 TCP+TLS 握手。设成 3000 时美欧节点一丢包就被判死，
  // 故障转移反而会把你切到更差的节点上。
  // 代价：真挂掉的节点最坏多等 6 秒才判死，这只影响「多久发现」，不影响切换结果。
  timeout: 6000,
  url: 'https://www.apple.com/library/test/success.html',
  'expected-status': '200',
  lazy: true,
  'max-failed-times': 3,
  'empty-fallback': 'REJECT',
};

// --- 探活节奏（故障转移的关键参数，改这里就够了）---

/**
 * 单位：秒。
 * 越小切换越快，但探活请求会成比例增加，机场侧看到的就是你的节点在发 HTTPS。
 *
 * 有一条硬约束：单轮探活耗时 ≈ ceil(节点数 / 10) × timeout。
 * 10 是内核写死的并发上限（provider/healthcheck.go 的 b.SetLimit(10)，无配置项），
 * timeout 就是上面的 6s。interval 必须大于单轮耗时，否则上一轮没跑完，下一次 tick
 * 会被 singleDo.Do 直接跳过，实际间隔等于单轮耗时，设定值等于白设。
 *   1~7 个节点   → 单轮最坏 6s  → interval 10 有 4s 余量，可行（当前情况）
 *   11~14 个节点 → 单轮最坏 12s → interval 10 顶满，必须调回 ≥ 20
 *   20 个节点    → 单轮最坏 12s → interval 30 合适
 *
 * 当前取 10s 的前提是「订阅只有 7 个节点 + 极简模式（全部节点挤在一个 fallback 组）」。
 * 探活量 = 7 × 360 = 2520 次/小时，按每次 3~5KB 算日均 240~400MB。
 * 订阅换成大节点包之后务必把这里调回去，否则探活会和真实流量抢带宽。
 *
 * 参考档位：
 * 60s：每节点每小时 60 次，20 节点约 1300 次/时，通用值。
 * 180s：折中，最坏 3 分钟切换，流量降到 1/3。
 * 300s：行业普遍值（Clash 系默认），最坏 5 分钟切换。
 *
 * 注意这个值只决定「定时探活」的快慢。有流量时走的是另一条更快的路——
 * 连续拨号失败 max-failed-times 次就立即全组重测，跟这里无关。
 */
const fallbackCheckInterval = 10;

/**
 * 官方定义：「最大失败次数，超过则触发一次强制健康检查」，默认 5。
 *
 * 注意它统计的**不是探活失败**，而是真实拨号失败（GroupBase.onDialFailed）。
 * 探活本身没有「连续失败几次才算死」的门槛：一次 URLTest 失败、或者状态码不匹配
 * expected-status，adapter.Proxy.URLTest 的 defer 里就直接 state.alive.Store(false)。
 * 也就是说节点是「测一次就判死」的。
 *
 * 所以这个值管的是「有流量时的加速通道」，不是判定门槛：
 *   有流量 → 连续拨号失败 2 次就强制体检一次，不必等下一个探活周期；
 *   没流量 → 等定时探活在 fallbackCheckInterval 内发现。
 * 两条路谁先到算谁，所以「节点挂掉 → 新连接绕开它」最坏就是一个 interval，
 * 不是 interval × max-failed-times。
 *
 * 有个细节：groupbase.go 的 onDialFailed 里，两次失败必须发生在 testTimeout 毫秒
 * 之内才会累加，超时就把计数清零。testTimeout 就是上面的 timeout: 6000，
 * 所以这个加速通道的有效窗口是 6 秒。
 *
 * 调到 1 的代价是：网络抖一下就触发一轮全组体检，换来频繁重连和断流。
 */
const fallbackMaxFailedTimes = 2;

// select策略组通用配置
const selectBaseOption = {
  ...groupBaseOption,
  type: 'select',
};

// url-test策略组通用配置
// 这里不重复写 interval / timeout / max-failed-times，沿用 groupBaseOption 的 300s。
// 想让它响应更快可以单独加 interval: 180，但那是额外的探活开销，按需改。
//
// 300s 与 fallback 的 fallbackCheckInterval 不等长是有意的：url-test 只决定「谁最快」，
// 慢一分钟无所谓；fallback 决定「谁还活着」，慢一分钟就是断流。
// 两者共用一个值只会让其中一个变差。
//
// lazy 沿用 groupBaseOption 的 true（懒测）。唯一的例外是极简模式下的
// 「默认代理-自动选择」，那里会覆盖成 false，原因见该处注释。
const urlTestBaseOption = {
  ...groupBaseOption,
  type: 'url-test',
  tolerance: 50,
  'exclude-type': 'direct',
  icon: `${iconBaseUrl}Auto.svg`,
  hidden: true,
};

// fallback策略组通用配置
// 与 url-test 的本质区别：
//   url-test 永远挑延迟最低的，延迟一波动就在节点之间来回跳；
//   fallback 严格按 proxies 顺序取第一个可用的，前面一挂立刻顶下一个，属主备模型。
//
// lazy 必须显式设 false。官方定义：「未选择到当前策略组时，不进行测试」，默认 true。
// 也就是说用户没在界面上手动选中某个 fallback 组时，它压根不探活，状态一直过期，
// 真出故障要接管时才发现拿的是旧数据，切换会慢一大拍。故障转移组必须常测。
// 唯一的例外是「成员全是策略组」的全局 fallback，调用侧会把它覆盖成 true——
// 那时子组已经在常测，再测一遍等于让每个节点被两套定时器打。
const fallbackBaseOption = {
  ...groupBaseOption,
  type: 'fallback',
  interval: fallbackCheckInterval,
  'max-failed-times': fallbackMaxFailedTimes,
  lazy: false,
  'exclude-type': 'direct',
  // MyClash 的 Icons/svg 里没有 Fallback 专用图标，用 Available 代替，
  // 好处是跟其他组共用同一个 CDN，不额外依赖外部图标仓库。
  icon: `${iconBaseUrl}Available.svg`,
  hidden: true,
};

// 定义基础策略组
// 注意：故障转移不在这里。它是地区级的，由 createNodeGroup 按地区动态生成，
// 硬塞进基础组只会得到一个铺满全部裸节点的巨型 fallback，与地区级完全重复。
const baseGroups = [
  {
    name: '手动选择',
    baseOption: selectBaseOption,
    includeAll: true,
    icon: `${iconBaseUrl}Static.svg`,
  },
  {
    name: '自动选择',
    baseOption: urlTestBaseOption,
    includeAll: true,
    icon: `${iconBaseUrl}Auto.svg`,
  },
];

// 仅用于在Bettbox上显示图形化界面
const regionServiceConfigs = regionDefinitions.map((region) => ({
  name: region.name,
  icon: region.icon,
  isRegionGroup: true,
}));

// 定义分流策略组配置
const serviceConfigs = [
  ...baseGroups,
  {
    name: 'FCM',
    baseOption: selectBaseOption,
    direct: true,
    defaultSelected: '直连',
    providers: {
      googlefcm: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/googlefcm.mrs`,
        path: './ruleset/googlefcm.mrs',
        'path-in-bundle': 'geo/geosite/googlefcm.mrs',
      },
    },
    icon: `${iconBaseUrl}Fcm.svg`,
    rules: ['RULE-SET,googlefcm,FCM'],
  },
  {
    name: 'YouTube',
    baseOption: selectBaseOption,
    providers: {
      youtube: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/youtube.mrs`,
        path: './ruleset/youtube.mrs',
        'path-in-bundle': 'geo/geosite/youtube.mrs',
      },
    },
    icon: `${iconBaseUrl}YouTube.svg`,
    rules: ['RULE-SET,youtube,YouTube'],
  },
  {
    name: 'Google',
    baseOption: selectBaseOption,
    providers: {
      google: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/google.mrs`,
        path: './ruleset/google.mrs',
        'path-in-bundle': 'geo/geosite/google.mrs',
      },
      google_ip: {
        ...ipCidrRuleProviderBase,
        url: `${ruleSetBaseUrl}geoip/google.mrs`,
        path: './ruleset/google_ip.mrs',
        'path-in-bundle': 'geo/geoip/google.mrs',
      },
    },
    icon: `${iconBaseUrl}Google.svg`,
    rules: ['RULE-SET,google,Google'],
    ipRules: ['RULE-SET,google_ip,Google'],
  },
  {
    name: 'AI',
    baseOption: selectBaseOption,
    defaultSelected: '美国',
    providers: {
      ai: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/category-ai-!cn.mrs`,
        path: './ruleset/ai.mrs',
        'path-in-bundle': 'geo/geosite/category-ai-!cn.mrs',
      },
    },
    icon: `${iconBaseUrl}OpenAI.svg`,
    rules: [
      'RULE-SET,ai,AI',
      'DOMAIN,cdn.usefathom.com,AI',
      'DOMAIN-SUFFIX,intercom.io,AI',
      'DOMAIN-SUFFIX,intercomcdn.com,AI',
    ],
  },
  {
    name: 'GitHub',
    baseOption: selectBaseOption,
    providers: {
      github: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/github.mrs`,
        path: './ruleset/github.mrs',
        'path-in-bundle': 'geo/geosite/github.mrs',
      },
    },
    icon: `${iconBaseUrl}GitHub.svg`,
    rules: ['RULE-SET,github,GitHub'],
  },
  {
    name: 'Microsoft',
    baseOption: selectBaseOption,
    direct: true,
    providers: {
      microsoft: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/microsoft.mrs`,
        path: './ruleset/microsoft.mrs',
        'path-in-bundle': 'geo/geosite/microsoft.mrs',
      },
      microsoft_ip: {
        ...ipCidrRuleProviderBase,
        url: `${ruleSetBaseUrl}geoip/microsoft.mrs`,
        path: './ruleset/microsoft_ip.mrs',
        'path-in-bundle': 'geo/geoip/microsoft.mrs',
      },
    },
    icon: `${iconBaseUrl}Microsoft.svg`,
    rules: ['RULE-SET,microsoft,Microsoft'],
    ipRules: ['RULE-SET,microsoft_ip,Microsoft'],
  },
  {
    name: 'Apple',
    baseOption: selectBaseOption,
    direct: true,
    providers: {
      apple: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/apple.mrs`,
        path: './ruleset/apple.mrs',
        'path-in-bundle': 'geo/geosite/apple.mrs',
      },
      apple_ip: {
        ...ipCidrRuleProviderBase,
        url: `${ruleSetBaseUrl}geoip/apple.mrs`,
        path: './ruleset/apple_ip.mrs',
        'path-in-bundle': 'geo/geoip/apple.mrs',
      },
    },
    icon: `${iconBaseUrl}Apple.svg`,
    rules: ['RULE-SET,apple,Apple'],
    ipRules: ['RULE-SET,apple_ip,Apple'],
  },
  {
    name: 'Telegram',
    baseOption: selectBaseOption,
    providers: {
      telegram: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/telegram.mrs`,
        path: './ruleset/telegram.mrs',
        'path-in-bundle': 'geo/geosite/telegram.mrs',
      },
      telegram_ip: {
        ...ipCidrRuleProviderBase,
        url: `${ruleSetBaseUrl}geoip/telegram.mrs`,
        path: './ruleset/telegram_ip.mrs',
        'path-in-bundle': 'geo/geoip/telegram.mrs',
      },
    },
    icon: `${iconBaseUrl}Telegram.svg`,
    rules: ['RULE-SET,telegram,Telegram'],
    ipRules: ['RULE-SET,telegram_ip,Telegram'],
  },
  {
    name: 'Steam',
    baseOption: selectBaseOption,
    direct: true,
    providers: {
      steam: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/steam.mrs`,
        path: './ruleset/steam.mrs',
        'path-in-bundle': 'geo/geosite/steam.mrs',
      },
      steam_ip: {
        ...ipCidrRuleProviderBase,
        url: `${ruleSetBaseUrl}geoip/steam.mrs`,
        path: './ruleset/steam_ip.mrs',
        'path-in-bundle': 'geo/geoip/steam.mrs',
      },
    },
    icon: `${iconBaseUrl}Steam.svg`,
    rules: ['RULE-SET,steam,Steam'],
    ipRules: ['RULE-SET,steam_ip,Steam'],
  },
  {
    name: 'TikTok',
    baseOption: selectBaseOption,
    defaultSelected: '日本',
    providers: {
      tiktok: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/tiktok.mrs`,
        path: './ruleset/tiktok.mrs',
        'path-in-bundle': 'geo/geosite/tiktok.mrs',
      },
      tiktok_ip: {
        ...ipCidrRuleProviderBase,
        url: `${ruleSetBaseUrl}geoip/tiktok.mrs`,
        path: './ruleset/tiktok_ip.mrs',
        'path-in-bundle': 'geo/geoip/tiktok.mrs',
      },
    },
    icon: `${iconBaseUrl}TikTok.svg`,
    rules: ['RULE-SET,tiktok,TikTok'],
    ipRules: ['RULE-SET,tiktok_ip,TikTok'],
  },
  {
    name: 'Twitter',
    baseOption: selectBaseOption,
    providers: {
      twitter: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/twitter.mrs`,
        path: './ruleset/twitter.mrs',
        'path-in-bundle': 'geo/geosite/twitter.mrs',
      },
      twitter_ip: {
        ...ipCidrRuleProviderBase,
        url: `${ruleSetBaseUrl}geoip/twitter.mrs`,
        path: './ruleset/twitter_ip.mrs',
        'path-in-bundle': 'geo/geoip/twitter.mrs',
      },
    },
    icon: `${iconBaseUrl}Twitter.svg`,
    rules: ['RULE-SET,twitter,Twitter'],
    ipRules: ['RULE-SET,twitter_ip,Twitter'],
  },
  {
    name: 'Reddit',
    baseOption: selectBaseOption,
    providers: {
      reddit: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/reddit.mrs`,
        path: './ruleset/reddit.mrs',
        'path-in-bundle': 'geo/geosite/reddit.mrs',
      },
    },
    icon: `${iconBaseUrl}Reddit.svg`,
    rules: ['RULE-SET,reddit,Reddit'],
  },
  {
    name: 'Meta',
    baseOption: selectBaseOption,
    providers: {
      meta: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/meta.mrs`,
        path: './ruleset/meta.mrs',
        'path-in-bundle': 'geo/geosite/meta.mrs',
      },
      facebook_ip: {
        ...ipCidrRuleProviderBase,
        url: `${ruleSetBaseUrl}geoip/facebook.mrs`,
        path: './ruleset/facebook_ip.mrs',
        'path-in-bundle': 'geo/geoip/facebook.mrs',
      },
    },
    icon: `${iconBaseUrl}Meta.svg`,
    rules: ['RULE-SET,meta,Meta'],
    ipRules: ['RULE-SET,facebook_ip,Meta'],
  },
  {
    name: 'Line',
    baseOption: selectBaseOption,
    providers: {
      line: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/line.mrs`,
        path: './ruleset/line.mrs',
        'path-in-bundle': 'geo/geosite/line.mrs',
      },
    },
    icon: `${iconBaseUrl}Line.svg`,
    rules: ['RULE-SET,line,Line'],
  },
  {
    name: 'Netflix',
    baseOption: selectBaseOption,
    providers: {
      netflix: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/netflix.mrs`,
        path: './ruleset/netflix.mrs',
        'path-in-bundle': 'geo/geosite/netflix.mrs',
      },
      netflix_ip: {
        ...ipCidrRuleProviderBase,
        url: `${ruleSetBaseUrl}geoip/netflix.mrs`,
        path: './ruleset/netflix_ip.mrs',
        'path-in-bundle': 'geo/geoip/netflix.mrs',
      },
    },
    icon: `${iconBaseUrl}Netflix.svg`,
    rules: ['RULE-SET,netflix,Netflix'],
    ipRules: ['RULE-SET,netflix_ip,Netflix'],
  },
  {
    name: 'Emby',
    baseOption: selectBaseOption,
    direct: true,
    providers: {
      emby: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/category-emby.mrs`,
        path: './ruleset/emby.mrs',
        'path-in-bundle': 'geo/geosite/category-emby.mrs',
      },
    },
    icon: `${iconBaseUrl}Emby.svg`,
    rules: ['RULE-SET,emby,Emby'],
  },
  {
    name: 'PikPak',
    baseOption: selectBaseOption,
    direct: true,
    providers: {
      pikpak: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/pikpak.mrs`,
        path: './ruleset/pikpak.mrs',
        'path-in-bundle': 'geo/geosite/pikpak.mrs',
      },
    },
    icon: `${iconBaseUrl}PikPak.svg`,
    rules: ['RULE-SET,pikpak,PikPak'],
  },
  {
    name: 'Spotify',
    baseOption: selectBaseOption,
    direct: true,
    providers: {
      spotify: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/spotify.mrs`,
        path: './ruleset/spotify.mrs',
        'path-in-bundle': 'geo/geosite/spotify.mrs',
      },
      spotify_ip: {
        ...ipCidrRuleProviderBase,
        url: `${ruleSetBaseUrl}geoip/spotify.mrs`,
        path: './ruleset/spotify_ip.mrs',
        'path-in-bundle': 'geo/geoip/spotify.mrs',
      },
    },
    icon: `${iconBaseUrl}Spotify.svg`,
    rules: ['RULE-SET,spotify,Spotify'],
    ipRules: ['RULE-SET,spotify_ip,Spotify'],
  },
  {
    name: 'Crypto',
    baseOption: selectBaseOption,
    defaultSelected: '日本',
    providers: {
      cryptocurrency: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/category-cryptocurrency.mrs`,
        path: './ruleset/cryptocurrency.mrs',
        'path-in-bundle': 'geo/geosite/category-cryptocurrency.mrs',
      },
    },
    icon: `${iconBaseUrl}Bitcoin.svg`,
    rules: ['RULE-SET,cryptocurrency,Crypto'],
  },
  {
    name: 'PayPal',
    baseOption: selectBaseOption,
    defaultSelected: '美国',
    providers: {
      paypal: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/paypal.mrs`,
        path: './ruleset/paypal.mrs',
        'path-in-bundle': 'geo/geosite/paypal.mrs',
      },
    },
    icon: `${iconBaseUrl}PayPal.svg`,
    rules: ['RULE-SET,paypal,PayPal'],
  },
  {
    name: 'Patreon',
    baseOption: selectBaseOption,
    defaultSelected: '香港',
    providers: {
      patreon: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/patreon.mrs`,
        path: './ruleset/patreon.mrs',
        'path-in-bundle': 'geo/geosite/patreon.mrs',
      },
    },
    icon: `${iconBaseUrl}Patreon.svg`,
    rules: ['RULE-SET,patreon,Patreon'],
  },
  {
    name: 'EHentai',
    baseOption: selectBaseOption,
    direct: true,
    defaultSelected: '美国',
    providers: {
      ehentai: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/ehentai.mrs`,
        path: './ruleset/ehentai.mrs',
        'path-in-bundle': 'geo/geosite/ehentai.mrs',
      },
    },
    icon: `${iconBaseUrl}EHentai.svg`,
    rules: ['RULE-SET,ehentai,EHentai'],
  },
  {
    name: 'AdBlock',
    baseOption: selectBaseOption,
    reject: true,
    priority: true,
    providers: {
      'category-ads': {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/category-ads.mrs`,
        path: './ruleset/category-ads.mrs',
        'path-in-bundle': 'geo/geosite/category-ads.mrs',
      },
    },
    icon: `${iconBaseUrl}AdBlock.svg`,
    rules: ['RULE-SET,category-ads,AdBlock'],
  },
  ...regionServiceConfigs,
];

/**
 * 适配 Bettbox 策略组开关
 * 声明哪些开关属于策略组：基础策略组 + 全部分流策略组。
 *
 * 额外追加「故障转移」：它不是基础策略组（由地区动态生成），但必须出现在
 * Bettbox 的开关面板里，否则用户在 App 里根本关不掉这个功能，只能改源码。
 */
Compatible_With_Bettbox.policyGroupOptions = [...serviceConfigs.map((svc) => svc.name), '故障转移'];

// ---节点过滤、重命名及验证---

/**
 * 零宽/不可见字符：部分机场会在节点名中逐字符插入这类字符（如 H\u200BK），会打断地区、倍率等正则匹配。
 *
 * 刻意排除三类「有语义」的字符，避免误伤：
 * - U+200C / U+200D（ZWNJ / ZWJ）：参与连字与 emoji 组合，删掉会改变字形；
 * - U+FE00–U+FE0F 及 U+E0100–U+E01EF（变体选择符）：控制 emoji 呈现方式。
 * 其余零宽/不可见字符不含任何语义，只用于干扰匹配，可安全忽略。
 */
const invisibleCharsRegex = /[\u00AD\u180E\u200B\u200E\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u115F\u1160\u3164\uFFA0]/g;

/**
 * 取节点名「可用于匹配」的形式：剥离零宽/不可见字符
 *
 * @param {string} name 节点原始名称（非字符串原样返回）
 */
function toMatchableName(name) {
  return typeof name === 'string' ? name.replace(invisibleCharsRegex, '') : name;
}

/**
 * 节点匹配缓存，避免重复执行正则
 */
const nodeGroupMatchCache = new Map();

/**
 * 获取节点名命中的节点组定义列表（带缓存）
 *
 * @param {string} proxyName 节点名称
 */
function getMatchedNodeGroups(proxyName) {
  if (nodeGroupMatchCache.has(proxyName)) {
    return nodeGroupMatchCache.get(proxyName);
  }

  const matchableName = toMatchableName(proxyName);
  const matchedNodeGroups = allNodeGroupDefinitions.filter((nodeGroupDef) => nodeGroupDef.regex.test(matchableName));
  nodeGroupMatchCache.set(proxyName, matchedNodeGroups);

  return matchedNodeGroups;
}

// 国旗 emoji（两个区域指示符）
const flagRegex = /[\u{1F1E6}-\u{1F1FF}]{2}/u;

/**
 * 标准化节点名称：补全地区国旗、折叠多余空格，并预缓存匹配结果
 *
 * @param {object} proxy 代理节点配置对象（需含 name 字段）
 */
function normalizeProxyName(proxy) {
  const originalName = proxy.name;

  const flag = originalName.match(flagRegex)?.[0];

  const nameWithoutFlag = (flag ? originalName.replace(flag, '') : originalName).replace(/\s+/g, ' ').trim();

  const matchedNodeGroups = getMatchedNodeGroups(originalName);

  const regionFlag = flag || matchedNodeGroups.find((nodeGroupDef) => nodeGroupDef.flag)?.flag;

  const normalizedName = regionFlag ? `${regionFlag} ${nameWithoutFlag}` : nameWithoutFlag;

  if (normalizedName !== originalName) {
    nodeGroupMatchCache.set(normalizedName, matchedNodeGroups);
  }

  return normalizedName === originalName ? proxy : { ...proxy, name: normalizedName };
}

/**
 * 修复 dialer-proxy 引用：目标被重命名则更新，被移除或不存在则删除引用
 *
 * @param {object} proxy 代理节点配置对象
 * @param {Map<string, string>} renameMap 旧名称到标准化后新名称的映射
 * @param {Set<string>} normalizedProxyNames 标准化后仍保留的节点名称集合
 */
function fixDialerProxy(proxy, renameMap, normalizedProxyNames) {
  const target = proxy['dialer-proxy'];
  if (!target) return proxy;

  if (renameMap.has(target)) {
    return { ...proxy, 'dialer-proxy': renameMap.get(target) };
  }

  if (normalizedProxyNames.has(target)) {
    return proxy;
  }

  const copy = { ...proxy };
  delete copy['dialer-proxy'];
  return copy;
}

/**
 * 读取代理 IP 版本偏好：仅其中一个开关开启时返回对应偏好，
 * 同时开启或同时关闭时返回 null（不应用任何偏好，节点保持原样）
 */
function getIpVersionPreference() {
  const ipv4PreferEnabled = ruleOptionsEnable.代理IPV4优先;
  const ipv6PreferEnabled = ruleOptionsEnable.代理IPV6优先;

  if (ipv4PreferEnabled && !ipv6PreferEnabled) return 'ipv4-prefer';
  if (ipv6PreferEnabled && !ipv4PreferEnabled) return 'ipv6-prefer';
  return null;
}

/**
 * 覆写结果里「已经被占用」的名字。
 *
 * 为什么要这份清单：内核先注册 proxies、再注册 proxy-groups，两处都是按名字查表，
 * 同名会直接让整份配置加载失败，而且有两种失败形态：
 *   1. 节点名 == 组名：注册组时命中 proxies 表里已有的键，报 "the duplicate name"。
 *   2. 节点名 == 组名，且该节点恰好被别的组收录：成员按名字查表查到的是策略组而不是节点，
 *      proxyGroupsDagSort 会判出环（节点叫 AI → 其他节点-故障转移 → AI 策略组 → 默认代理）。
 * 节点名是机场给的、不可控，所以在覆写阶段让路：冲突的节点统一加「(节点)」后缀。
 *
 * 注意清单里也包含 directProxies 的三个名字，它们会被原样追加进 proxies，
 * 订阅里若正好有一个同名节点，同样会撞成 duplicate name。
 */
const reservedNames = new Set([
  'GLOBAL',
  '默认代理',
  '直连',
  '漏网之鱼',
  '自建节点',
  '默认代理-自动选择',
  '默认代理-故障转移',
  '其他节点',
  '其他节点-自动选择',
  '其他节点-故障转移',
  // baseGroups 已并入 serviceConfigs，这里一并覆盖
  ...serviceConfigs.map((svc) => svc.name),
  ...allNodeGroupDefinitions.flatMap((r) => [r.name, `${r.name}-自动选择`, `${r.name}-故障转移`]),
  ...directProxies.map((p) => p.name),
  // 内核内置出站，同名会在 ParseProxy 阶段报 duplicate name
  'DIRECT',
  'REJECT',
  'REJECT-DROP',
  'PASS',
  'PASS-RULE',
  'COMPATIBLE',
  // 链式代理策略组名（上游合入，默认关闭）。与 fork 其他自创组名一样纳入防重，
  // 否则订阅里恰好有同名节点时会和 chainGroup 重名，整份配置加载失败。
  '链式中转',
  '链式落地',
]);

/**
 * 与保留名冲突时，给节点让出一个不冲突的名字。
 * 后缀里保留原名的地区关键字，覆盖后依然能正确归入地区组。
 */
function reserveProxyName(name, usedNames) {
  if (!reservedNames.has(name)) return name;

  let candidate = `${name} (节点)`;
  let index = 2;
  while (usedNames.has(candidate) || reservedNames.has(candidate)) {
    candidate = `${name} (节点 ${index++})`;
  }

  return candidate;
}

/**
 * 过滤并标准化节点：剔除内置/信息节点、按配置过滤、去重、修复 dialer-proxy 引用，空列表时抛错
 *
 * @param {object} config 机场订阅原始配置（读取 proxies 列表）
 */
function filterAndNormalizeProxies(config) {
  nodeGroupMatchCache.clear();

  const filterLowRateProxiesEnabled = ruleOptionsEnable.过滤低倍率节点;
  const filterHighRateProxiesEnabled = ruleOptionsEnable.过滤高倍率节点;
  const filterNonRegionProxiesEnabled = ruleOptionsEnable.过滤非地区节点;

  const originalProxies = config.proxies || [];

  const filteredRawProxies = originalProxies.filter((proxy) => {
    const type = String(proxy.type ?? '').toLowerCase();
    if (type === 'direct' || type === 'reject' || type === 'rematch' || type === 'dns') return false;

    const matchableName = toMatchableName(proxy.name);
    const matchedNodeGroups = getMatchedNodeGroups(proxy.name);
    const isRateFiltered =
      (filterLowRateProxiesEnabled &&
        matchedNodeGroups.some((nodeGroupDef) => nodeGroupDef.name === lowRateGroupName)) ||
      (filterHighRateProxiesEnabled &&
        matchedNodeGroups.some((nodeGroupDef) => nodeGroupDef.name === highRateGroupName));

    if (isRateFiltered) return false;

    if (!filterNonRegionProxiesEnabled) return true;

    const isRegionProxy = matchedNodeGroups.some((nodeGroupDef) => regionDefinitions.includes(nodeGroupDef));

    return isRegionProxy || !excludeFilter.test(matchableName);
  });

  const renameMap = new Map();
  const normalizedProxies = [];
  const uniqueNames = new Set();

  for (const rawProxy of filteredRawProxies) {
    const normalized = normalizeProxyName(rawProxy);
    // 与策略组/内置出站/直连节点同名的，改名让路（详见 reservedNames 的注释）
    const name = reserveProxyName(normalized.name, uniqueNames);

    if (name !== rawProxy.name) {
      renameMap.set(rawProxy.name, name);
    }
    if (uniqueNames.has(name)) {
      continue;
    }

    uniqueNames.add(name);
    normalizedProxies.push(name === normalized.name ? normalized : { ...normalized, name });
  }

  const normalizedProxyNames = new Set(normalizedProxies.map((p) => p.name));

  const filteredProxies = normalizedProxies.map((proxy) => fixDialerProxy(proxy, renameMap, normalizedProxyNames));

  if (!filteredProxies.length) {
    throw new Error('配置文件中未找到任何代理节点，请使用机场提供的配置文件进行覆写');
  }

  const ipVersionPreference = getIpVersionPreference();
  if (ipVersionPreference) {
    return filteredProxies.map((proxy) =>
      proxy['ip-version'] === ipVersionPreference ? proxy : { ...proxy, 'ip-version': ipVersionPreference },
    );
  }

  return filteredProxies;
}

// ---构建地区组和倍率组---

/**
 * 构建节点策略组（地区/倍率/家宽/其他），可附带自动选择与故障转移组
 *
 * 结构（真实地区组 / 其他节点）：
 * ├─ 地区-故障转移（fallback）  按顺序兜底（enableFallback=true 且故障转移开关开启时）
 * ├─ 地区-自动选择（url-test）  按延迟挑
 * └─ 地区手动选择组（select）   成员为 [自动选择, 故障转移, ...裸节点]
 *
 * enableFallback=false 时不生成 fallback：倍率组/家宽组与地区组节点重叠，
 * 家宽节点数量少且是专用出口，生成 fallback 只会造成重复探活。
 *
 * @param {string} name 策略组名称
 * @param {string} icon 策略组图标 URL
 * @param {string[]} proxies 组内代理节点名称列表
 * @param {boolean} [enableFallback=true] 是否允许生成该组的故障转移组
 */
function createNodeGroup(name, icon, proxies, enableFallback = true) {
  const generateAutoSelectEnabled = ruleOptionsEnable.生成地区自动选择组;
  const hideManualSelectGroupEnabled = ruleOptionsEnable.隐藏地区手动选择组;

  // 防止空节点组生成无意义的策略组
  if (!proxies || proxies.length === 0) {
    return [];
  }

  const fallbackEnabled = ruleOptionsEnable.故障转移 && enableFallback;
  const fallbackName = `${name}-故障转移`;

  const groups = [];

  // 1. 故障转移
  if (fallbackEnabled) {
    groups.push({
      ...fallbackBaseOption,
      name: fallbackName,
      proxies: [...proxies],
    });
  }

  // 2. 自动选择（只测真实节点，不把故障转移组塞进候选）
  let urlTestName = null;
  if (generateAutoSelectEnabled) {
    urlTestName = `${name}-自动选择`;
    groups.push({
      ...urlTestBaseOption,
      name: urlTestName,
      proxies: [...proxies],
    });
  }

  // 3. 地区手动选择组：自动选择在前，故障转移第二，最后才是裸节点
  groups.push({
    ...selectBaseOption,
    name,
    icon,
    proxies: [...(urlTestName ? [urlTestName] : []), ...(fallbackEnabled ? [fallbackName] : []), ...proxies],
    hidden: hideManualSelectGroupEnabled,
  });

  return groups;
}

/**
 * 将节点按地区/倍率/家宽归类，构建地区、倍率、家宽策略组与“其他节点”组
 *
 * @param {object[]} filteredProxies 过滤并标准化后的订阅节点列表
 * @param {object[]} customProxies 标准化后的自定义节点列表
 */
function buildNodeGroups(filteredProxies, customProxies) {
  const generateRateGroupEnabled = ruleOptionsEnable.生成高低倍率组;
  const generateHomeGroupEnabled = ruleOptionsEnable.生成家宽节点组;

  // 开关统一按真值语义：缺省/未定义视为关闭，与分流组开关保持一致
  const isRegionEnabled = (nodeGroupDef) => Boolean(ruleOptionsEnable[nodeGroupDef.name]);
  const isNodeGroupEnabled = (nodeGroupDef) =>
    regionDefinitions.includes(nodeGroupDef)
      ? isRegionEnabled(nodeGroupDef)
      : rateNodeGroupDefinitions.includes(nodeGroupDef)
        ? generateRateGroupEnabled
        : generateHomeGroupEnabled;

  const proxyNamesByNodeGroup = Object.fromEntries(allNodeGroupDefinitions.map(({ name }) => [name, []]));
  const otherProxyNames = [];

  for (const proxy of [...filteredProxies, ...customProxies]) {
    const matchedNodeGroups = getMatchedNodeGroups(proxy.name);
    const isRegionProxy = matchedNodeGroups.some(
      (nodeGroupDef) => regionDefinitions.includes(nodeGroupDef) && isRegionEnabled(nodeGroupDef),
    );

    for (const nodeGroupDef of matchedNodeGroups) {
      proxyNamesByNodeGroup[nodeGroupDef.name].push(proxy.name);
    }

    if (!isRegionProxy) {
      otherProxyNames.push(proxy.name);
    }
  }

  const generatedNodeGroups = allNodeGroupDefinitions
    .filter((nodeGroupDef) => proxyNamesByNodeGroup[nodeGroupDef.name].length > 0 && isNodeGroupEnabled(nodeGroupDef))
    // 只有真实地区组才生成独立 fallback，倍率组和家宽组都不生成：
    // 家宽节点通常只有一两个、且是「原生 IP 解锁流媒体」这类专用出口，
    // 组内做故障转移没有备胎可选，反而多一组探活。
    .flatMap((nodeGroupDef) =>
      createNodeGroup(
        nodeGroupDef.name,
        nodeGroupDef.icon,
        proxyNamesByNodeGroup[nodeGroupDef.name],
        regionDefinitions.includes(nodeGroupDef),
      ),
    );

  // “其他节点”是跨地区的兜底池，保留 fallback 有意义
  if (otherProxyNames.length > 0) {
    generatedNodeGroups.push(...createNodeGroup('其他节点', `${iconBaseUrl}WorldMap.svg`, otherProxyNames));
  }

  return generatedNodeGroups;
}

// ---构建自定义节点组---

/**
 * 处理自定义节点：标准化名称、与订阅节点重名时添加“自建-”前缀、内部去重，
 * 并构建“自建节点”策略组。
 * 自定义节点不参与订阅节点过滤，也不参与 hosts 改写及 DNS 域名处理。
 *
 * @param {object[]} filteredProxies 过滤并标准化后的订阅节点列表（用于重名判断）
 * @param {object[]} [customProxyList=customProxyConfigs] 自定义节点配置列表，默认取脚本顶部的静态配置
 */
function buildCustomGroup(filteredProxies, customProxyList = customProxyConfigs) {
  const chainEnabled = ruleOptionsEnable.链式代理;

  if (!customProxyList.length) {
    if (chainEnabled) {
      throw new Error('启用失败，请在脚本中添加自定义节点后尝试');
    }
    return { customProxies: [], customProxyNames: [], customNodeGroup: null };
  }

  // 预订保留名，自定义节点与策略组/内置出站/直连节点重名时同样要加「自建-」前缀让路
  const usedNames = new Set([...filteredProxies.map((p) => p.name), ...reservedNames]);
  const customPrefix = '自建-';
  const customProxies = [];

  for (const proxy of customProxyList) {
    const normalized = normalizeProxyName(proxy);
    let name = normalized.name;
    while (usedNames.has(name)) {
      name = normalizeProxyName({ name: `${customPrefix}${name}` }).name.replace(`${customPrefix} `, customPrefix);
    }
    usedNames.add(name);

    let customProxy = name === normalized.name ? normalized : { ...normalized, name };
    if (chainEnabled && customProxy['dialer-proxy'] !== dialerProxyName) {
      customProxy = { ...customProxy, 'dialer-proxy': dialerProxyName };
    }
    customProxies.push(customProxy);
  }

  const customProxyNames = customProxies.map((p) => p.name);

  const customNodeGroup = {
    ...selectBaseOption,
    name: chainEnabled ? '链式落地' : '自建节点',
    proxies: customProxyNames,
    icon: `${iconBaseUrl}Server.svg`,
  };

  return {
    customProxies,
    customProxyNames,
    customNodeGroup,
  };
}

// ---构建基础策略组和分流策略组---

/**
 * 构建基础/分流策略组/部分节点组、GLOBAL 组与规则集，并汇总分流规则
 *
 * @param {object[]} filteredProxies 过滤并标准化后的订阅节点列表
 * @param {object[]} generatedNodeGroups 已生成的地区/倍率/家宽等节点策略组列表
 * @param {object} customInfo 自定义节点汇总信息（customProxyNames、customNodeGroup）
 */
function buildFunctionalGroups(filteredProxies, generatedNodeGroups, customInfo) {
  const minimalModeEnabled = ruleOptionsEnable.极简国内外分流模式;
  const addAllNodesToServiceGroupsEnabled = ruleOptionsEnable.分流组添加所有节点;
  const chainEnabled = ruleOptionsEnable.链式代理;
  const hideManualSelectGroupEnabled = ruleOptionsEnable.隐藏地区手动选择组;

  const functionalGroups = [];
  const functionalRules = [];
  const functionalIpRules = [];
  const priorityRules = [];
  const finalRuleProviders = { ...baseRuleProviders };

  const serviceGroupConfigs = serviceConfigs.filter((svc) => !svc.isRegionGroup);
  const { customProxyNames = [], customNodeGroup = null } = customInfo || {};
  const filteredProxyNames = filteredProxies.map((p) => p.name);
  const allProxyNames = [...filteredProxyNames, ...customProxyNames];
  const selectNodeGroupNames = generatedNodeGroups.filter((g) => g.type === 'select').map((g) => g.name);
  const fallbackNodeGroupNames = generatedNodeGroups.filter((g) => g.type === 'fallback').map((g) => g.name);
  const baseGroupNames = baseGroups.filter((g) => ruleOptionsEnable[g.name]).map((g) => g.name);
  const customNodeGroupNames = customNodeGroup ? [customNodeGroup.name] : [];

  const defaultFallbackName = '默认代理-故障转移';

  /**
   * 全局故障转移的成员：
   * - 正常模式：各地区-故障转移组。只对「组」做健康检查，探活量等于组数，
   *   而且拿到跨地区降级能力（香港全挂 → 自动跳日本）。
   * - 极简模式 / 地区组未生成：退化为裸节点，保证组不会空掉。
   */
  const globalFallbackMembers = fallbackNodeGroupNames.length > 0 ? fallbackNodeGroupNames : allProxyNames;

  const defaultFallbackGroup =
    ruleOptionsEnable.故障转移 && globalFallbackMembers.length > 0
      ? {
          ...fallbackBaseOption,
          name: defaultFallbackName,
          proxies: [...globalFallbackMembers],
          // 成员是「组」时不必按 fallbackCheckInterval 追：各地区 fallback 已是
          // lazy: false 常测，子组状态本身新鲜，父组再以同样频率复核一遍就是重复轮询。
          // 成员退化成裸节点时（极简模式 / 没有地区组），必须恢复常测。
          lazy: fallbackNodeGroupNames.length > 0,
          // interval 也必须一起改。本组是「默认代理」的第一个成员，几乎总在链路上、
          // 一直被 touch，lazy 挡不住它；沿用 fallbackBaseOption 的短间隔就等于
          // 每个周期都对子组再打一轮，而子组自己已经在常测。降回 url-test 档的 300s。
          ...(fallbackNodeGroupNames.length > 0 && { interval: groupBaseOption.interval }),
        }
      : null;

  const chainGroup =
    chainEnabled && customNodeGroup
      ? {
          ...selectBaseOption,
          name: dialerProxyName,
          proxies: filteredProxyNames,
          icon: `${iconBaseUrl}Bypass.svg`,
        }
      : null;

  if (minimalModeEnabled) {
    const defaultAutoSelectName = '默认代理-自动选择';

    const defaultAutoSelectGroup =
      ruleOptionsEnable.自动选择 && allProxyNames.length > 0
        ? {
            ...urlTestBaseOption,
            name: defaultAutoSelectName,
            proxies: [...allProxyNames],
            // 极简模式下唯一的测速组，这里必须常测（覆盖 urlTestBaseOption 的 lazy: true）。
            //
            // 原因：lazy 的判定是「最近一个 interval 内有连接经过才测」，lastTouch 只在真实
            // 拨号时刷新。极简模式下用户一旦选了「故障转移」，本组就没有流量经过，从内核启动
            // 测过那一次之后状态彻底冻结。几小时后切回来，url-test 会拿几小时前的延迟选点；
            // 更糟的是它初始化时 fast := proxies[0] 且不检查存活性，第一个节点若已挂
            // （delay 记为 0），后面节点 200 < 0 永不成立，会一直用那个死节点，直到下一轮
            // 探活（最长 300s）才纠正。
            //
            // 代价可控：极简模式只有 2 个非 select 组，本组 300s 一轮，19 节点时 +228 次/小时，
            // 相对故障转移的 1140 次/小时只多 20%。标准模式不做这个覆盖——那里有 7 个测速组，
            // 全部常测会让探活量接近翻倍，而每个地区都有独立 fallback 兜底，不需要手动切。
            lazy: false,
          }
        : null;

    const defaultGroup = {
      ...selectBaseOption,
      name: '默认代理',
      proxies: [
        ...(defaultAutoSelectGroup ? [defaultAutoSelectName] : []),
        ...(defaultFallbackGroup ? [defaultFallbackName] : []),
        ...allProxyNames,
      ],
      icon: `${iconBaseUrl}Proxy.svg`,
    };

    const directGroup = {
      ...selectBaseOption,
      name: '直连',
      proxies: [...directProxies.map((p) => p.name)],
      icon: `${iconBaseUrl}China.svg`,
      hidden: true,
    };

    const globalGroup = {
      ...selectBaseOption,
      name: 'GLOBAL',
      // 极简模式下只有 默认代理 / 默认代理-自动选择 / 默认代理-故障转移 / 自建 / 直连，
      // 直接全列出来即可。注意别漏掉自动选择和故障转移——原版这里只有「自动选择」，
      // 后来加 fallback 时容易顺手把它挤掉。
      proxies: [
        '默认代理',
        ...customNodeGroupNames,
        ...(chainGroup ? [chainGroup.name] : []),
        ...(defaultAutoSelectGroup ? [defaultAutoSelectName] : []),
        ...(defaultFallbackGroup ? [defaultFallbackName] : []),
        '直连',
      ],
      icon: `${iconBaseUrl}Global.svg`,
    };

    return {
      globalGroup,
      functionalGroups: [
        ...(defaultAutoSelectGroup ? [defaultAutoSelectGroup] : []),
        ...(defaultFallbackGroup ? [defaultFallbackGroup] : []),
        defaultGroup,
      ],
      functionalRules: [],
      functionalIpRules: [],
      priorityRules: [],
      finalRuleProviders,
      chainGroup,
      directGroup,
    };
  }

  // 全局故障转移放最前，默认代理引用它
  if (defaultFallbackGroup) {
    functionalGroups.push(defaultFallbackGroup);
  }

  functionalGroups.push({
    ...selectBaseOption,
    name: '默认代理',
    proxies: [
      ...(defaultFallbackGroup ? [defaultFallbackName] : []),
      ...selectNodeGroupNames,
      ...baseGroupNames,
      ...customNodeGroupNames,
    ],
    icon: `${iconBaseUrl}Proxy.svg`,
  });

  for (const svc of serviceGroupConfigs) {
    if (!ruleOptionsEnable[svc.name]) continue;

    (svc.priority ? priorityRules : functionalRules).push(...(svc.rules || []));
    functionalIpRules.push(...(svc.ipRules || []));
    Object.assign(finalRuleProviders, svc.providers || {});

    const functionalGroupProxies = svc.includeAll
      ? [...allProxyNames]
      : svc.reject
        ? ['REJECT', 'REJECT-DROP', 'PASS']
        : [
            '默认代理',
            ...customNodeGroupNames,
            ...baseGroupNames,
            ...selectNodeGroupNames,
            ...fallbackNodeGroupNames,
            ...(addAllNodesToServiceGroupsEnabled ? allProxyNames : []),
            ...(svc.direct ? ['直连'] : []),
          ];

    // default-selected 指向不存在的目标时，mihomo 不会报错，只会静默退回第一个成员并刷 warning。
    // 直接校验本组实际成员（groupProxies.includes 等价判据），目标不存在就不写该字段。
    const selected = functionalGroupProxies.includes(svc.defaultSelected) ? svc.defaultSelected : undefined;

    functionalGroups.push({
      ...svc.baseOption,
      name: svc.name,
      ...(svc.icon && { icon: svc.icon }),
      proxies: functionalGroupProxies,
      ...(selected !== undefined && { 'default-selected': selected }),
    });
  }

  functionalGroups.push({
    ...selectBaseOption,
    name: '漏网之鱼',
    proxies: ['默认代理', '直连', ...selectNodeGroupNames, ...fallbackNodeGroupNames],
    icon: `${iconBaseUrl}Stack.svg`,
  });

  const directGroup = {
    ...selectBaseOption,
    name: '直连',
    proxies: [...directProxies.map((p) => p.name)],
    icon: `${iconBaseUrl}China.svg`,
    hidden: hideManualSelectGroupEnabled,
  };

  const globalGroup = {
    ...selectBaseOption,
    name: 'GLOBAL',
    // 只放「默认代理 + 自建 + 直连 + 各地区手动选择组」，不复刻全部 20 多个分流组。
    // 把 functionalGroups 整个铺进来会让这个组有 30+ 个成员，客户端里翻不到底，
    // 而 rule 模式下 GLOBAL 本身只在手动切全局模式时才用得到。
    // 这里用 selectNodeGroupNames 而不是 generatedNodeGroups.map(...)：
    // 后者会把「香港-自动选择」「香港-故障转移」这些子组也铺进来，成员数翻三倍。
    proxies: [
      '默认代理',
      ...customNodeGroupNames,
      ...(chainGroup ? [chainGroup.name] : []),
      directGroup.name,
      ...selectNodeGroupNames,
    ],
    icon: `${iconBaseUrl}Global.svg`,
  };

  return {
    globalGroup,
    functionalGroups,
    functionalRules,
    functionalIpRules,
    priorityRules,
    finalRuleProviders,
    chainGroup,
    directGroup,
  };
}

// ---dns和hosts相关处理---

// 常见的公共 DNS，用于过滤订阅中的公共 DNS：按 IP 与域名关键字分开维护，避免运行时逐条判断
// 公共 DNS 的 IP 列表（IPv4 / IPv6）；IPv6 经 canonicalIp 归一化后精确匹配
const commonDnsIps = new Set(
  [
    // ==================== 国内 ====================

    // 阿里 AliDNS（阿里云）
    '223.5.5.5',
    '223.6.6.6',
    '2400:3200::1',
    '2400:3200:baba::1',

    // 腾讯 DNSPod（腾讯云）
    '119.29.29.29',
    '119.28.28.28',
    '182.254.116.116',
    '182.254.118.118',
    '1.12.12.12',
    '120.53.53.53',
    '2402:4e00::',
    '2402:4e00:1::',

    // 114DNS（南京信风）
    '114.114.114.114',
    '114.114.115.115',
    '114.114.114.119',
    '114.114.115.119',
    '114.114.114.110',
    '114.114.115.110',

    // 百度 BaiduDNS
    '180.76.76.76',
    '2400:da00::6666',

    // CNNIC SDNS（中国互联网络信息中心）
    '1.2.4.8',
    '210.2.4.8',
    '2001:dc7:1000::1',

    // 360 安全 DNS
    '101.226.4.6',
    '218.30.118.6',
    '123.125.81.6',
    '140.207.198.6',
    '2400:8800:1::6',
    '2400:8800:2::6',

    // 火山引擎（字节跳动）
    '180.184.1.1',
    '180.184.2.2',

    // OneDNS（微步在线，拦截版/纯净版/家庭版）
    '117.50.11.11',
    '117.50.22.22',
    '52.80.66.66',
    '117.50.10.10',
    '52.80.52.52',
    '117.50.60.30',
    '52.80.60.30',
    '2400:7fc0:849e:200::4',
    '2404:c2c0:85d8:901::4',
    '2400:7fc0:849e:200::8',
    '2404:c2c0:85d8:901::8',

    // 清华大学 TUNA
    '101.6.6.6',
    '2001:da8::666',

    // 下一代互联网国家工程中心（IPv6 公共 DNS）
    '240c::6666',
    '240c::6644',

    // 中国科学技术大学（教育网防污染）
    '202.141.162.123',
    '202.141.178.13',

    // Quad101（TWNIC，中国台湾）
    '101.101.101.101',
    '101.102.103.104',
    '2001:de4::101',
    '2001:de4::102',

    // ==================== 国外 ====================

    // Cloudflare
    '1.1.1.1',
    '1.0.0.1',
    '1.1.1.2',
    '1.0.0.2',
    '1.1.1.3',
    '1.0.0.3',
    '2606:4700:4700::1111',
    '2606:4700:4700::1001',
    '2606:4700:4700::1112',
    '2606:4700:4700::1002',
    '2606:4700:4700::1113',
    '2606:4700:4700::1003',

    // Google Public DNS
    '8.8.8.8',
    '8.8.4.4',
    '2001:4860:4860::8888',
    '2001:4860:4860::8844',
    '2001:4860:4860::6464',
    '2001:4860:4860::64',

    // Quad9（推荐 Secure / Secured / Unsecured / ECS）
    '9.9.9.9',
    '9.9.9.10',
    '9.9.9.11',
    '149.112.112.9',
    '149.112.112.10',
    '149.112.112.11',
    '149.112.112.112',
    '2620:fe::fe',
    '2620:fe::9',
    '2620:fe::10',
    '2620:fe::11',

    // Cisco OpenDNS（含 FamilyShield/DoH）
    '208.67.222.222',
    '208.67.220.220',
    '208.67.222.123',
    '208.67.220.123',
    '146.112.41.2',
    '146.112.41.3',
    '146.112.41.4',
    '146.112.41.5',
    '2620:119:35::35',
    '2620:119:53::53',
    '2620:119:35::123',
    '2620:119:53::123',
    '2620:119:fc::2',
    '2620:119:fc::3',
    '2620:119:fc::4',
    '2620:119:fc::5',
    '2620:0:ccc::2',
    '2620:0:ccd::2',

    // AdGuard DNS（含家庭版/无过滤版）
    '94.140.14.14',
    '94.140.15.15',
    '94.140.14.15',
    '94.140.15.16',
    '94.140.14.140',
    '94.140.14.141',
    '2a10:50c0::ad1:ff',
    '2a10:50c0::ad2:ff',
    '2a10:50c0::bad1:ff',
    '2a10:50c0::bad2:ff',
    '2a10:50c0::1:ff',
    '2a10:50c0::2:ff',

    // Control D（免费解析 0-5 档 + DoH/DoT 引导端点）
    '76.76.2.0',
    '76.76.2.1',
    '76.76.2.2',
    '76.76.2.3',
    '76.76.2.4',
    '76.76.2.5',
    '76.76.2.11',
    '76.76.10.0',
    '76.76.10.1',
    '76.76.10.2',
    '76.76.10.3',
    '76.76.10.4',
    '76.76.10.5',
    '76.76.10.11',
    '76.76.19.19',
    '76.223.122.150',
    '2606:1a40::',
    '2606:1a40::1',
    '2606:1a40::2',
    '2606:1a40::3',
    '2606:1a40::4',
    '2606:1a40::5',
    '2606:1a40::11',
    '2606:1a40:1::',
    '2606:1a40:1::1',
    '2606:1a40:1::2',
    '2606:1a40:1::3',
    '2606:1a40:1::4',
    '2606:1a40:1::5',
    '2606:1a40:1::11',

    // CleanBrowsing（安全/家庭/成人版 IPv6）
    '185.228.168.9',
    '185.228.169.9',
    '185.228.168.10',
    '185.228.169.11',
    '185.228.168.168',
    '185.228.169.168',
    '2a0d:2a00:1::',
    '2a0d:2a00:1::1',
    '2a0d:2a00:1::2',
    '2a0d:2a00:2::',
    '2a0d:2a00:2::1',
    '2a0d:2a00:2::2',

    // Yandex DNS（Basic/Safe/Family）
    '77.88.8.8',
    '77.88.8.1',
    '77.88.8.88',
    '77.88.8.2',
    '77.88.8.7',
    '77.88.8.3',
    '2a02:6b8::feed:0ff',
    '2a02:6b8:0:1::feed:0ff',
    '2a02:6b8::feed:bad',
    '2a02:6b8:0:1::feed:bad',
    '2a02:6b8::feed:a11',
    '2a02:6b8:0:1::feed:a11',

    // Neustar UltraDNS
    '156.154.70.1',
    '156.154.71.1',
    '156.154.70.2',
    '156.154.71.2',
    '2610:a1:1018::1',
    '2610:a1:1019::1',

    // Mullvad DNS（无过滤/广告/base/extended/family/all，公共服务已于 2026-11 关停，保留历史条目）
    '194.242.2.2',
    '194.242.2.3',
    '194.242.2.4',
    '194.242.2.5',
    '194.242.2.6',
    '194.242.2.9',
    '2a07:e340::2',
    '2a07:e340::3',
    '2a07:e340::4',
    '2a07:e340::5',
    '2a07:e340::6',
    '2a07:e340::9',

    // Hurricane Electric
    '74.82.42.42',
    '2001:470:20::2',

    // DNS.SB
    '185.222.222.222',
    '45.11.45.11',
    '2a09::',
    '2a11::',

    // Level3 / Lumen
    '4.2.2.1',
    '4.2.2.2',
    '4.2.2.3',
    '4.2.2.4',
    '4.2.2.5',
    '4.2.2.6',

    // Comodo Secure DNS
    '8.26.56.26',
    '8.20.247.20',

    // Neustar UltraDNS（原 Verisign Public DNS，2020-12 转让至 Neustar）
    '64.6.64.6',
    '64.6.65.6',

    // Oracle OCI Recursive DNS（原 Dyn）
    '216.146.35.35',
    '216.146.36.36',
  ].map(canonicalIp),
);

// 公共 DNS 的域名关键字列表；host 包含任一关键字即视为公共 DNS（大小写不敏感）
const commonDnsKeywords = [
  // ==================== 国内 ====================

  // 阿里 AliDNS（阿里云）
  'alidns',

  // 腾讯 DNSPod（腾讯云）
  'doh.pub',
  'dot.pub',
  'dns.pub',
  'dnspod',

  // 百度 BaiduDNS
  'dns.baidu',

  // CNNIC SDNS（中国互联网络信息中心）
  'cnnic',

  // 360 安全 DNS
  'doh.360',
  'dot.360',
  'dns.360',

  // OneDNS（微步在线，拦截版/纯净版/家庭版）
  'onedns.net',

  // Quad101（TWNIC，中国台湾）
  'quad101',
  'twnic',

  // ==================== 国外 ====================

  // Cloudflare
  'dns.cloudflare',
  'cloudflare-dns',
  'one.one.one.one',

  // Google Public DNS
  'dns.google',

  // Quad9（推荐 Secure / Secured / Unsecured / ECS）
  'quad9',

  // Cisco OpenDNS（含 FamilyShield/DoH）
  'opendns',

  // AdGuard DNS（含家庭版/无过滤版）
  'adguard',

  // Control D（免费解析 0-5 档 + DoH/DoT 引导端点）
  'controld',

  // CleanBrowsing（安全/家庭/成人版 IPv6）
  'cleanbrowsing',

  // Yandex DNS（Basic/Safe/Family）
  'yandex',

  // Mullvad DNS（无过滤/广告/base/extended/family/all，公共服务已于 2026-11 关停，保留历史条目）
  'mullvad',

  // Hurricane Electric
  'ordns.he.net',

  // DNS.SB
  'dns.sb',
  'doh.sb',

  // Comodo Secure DNS
  'comodo',

  // NextDNS
  'nextdns',

  // Apple
  'dns.apple',
];

// 国内外 DNS 定义
const chinaDns = ['223.5.5.5#DIRECT', '119.29.29.29#DIRECT'];
const foreignDns = ['1.1.1.1#默认代理', 'https://dns.google/dns-query#默认代理'];
const defaultDns = ['114.114.114.114#DIRECT', 'tls://223.5.5.5#DIRECT', 'https://1.12.12.12/dns-query#DIRECT'];
const proxyServerDns = ['114.114.114.114#DIRECT', 'tls://223.5.5.5#DIRECT', 'https://doh.pub/dns-query#DIRECT'];

/**
 * 构建分流组域名规则集的 DNS 策略：将 foreignDns 的代理后缀替换为对应分流组，
 * 以 rule-set:<规则集名> 为键写入 nameserver-policy；仅包含已启用的分流组，
 * 极简国内外分流模式、包含直连节点的分流组与拒绝类分流组（如 AdBlock）不写入
 */
function buildRuleSetDnsPolicy() {
  if (ruleOptionsEnable.极简国内外分流模式) return {};

  const foreignDnsWithoutSuffix = foreignDns.map((dns) => stripDnsSuffix(dns));
  const ruleSetDnsPolicy = {};

  for (const svc of serviceConfigs) {
    if (svc.reject || svc.direct || !ruleOptionsEnable[svc.name] || !svc.providers) continue;

    const groupDns = foreignDnsWithoutSuffix.map((dns) => `${dns}#${svc.name}`);
    for (const [providerName, provider] of Object.entries(svc.providers)) {
      if (provider.behavior === 'domain') ruleSetDnsPolicy[`rule-set:${providerName}`] = groupDns;
    }
  }

  return ruleSetDnsPolicy;
}

/**
 * hosts 匹配优先级：精确 > +. > . > *（同级按出现顺序）
 *
 * @param {string} pattern hosts 域名匹配模式
 */
function hostSpecificity(pattern) {
  if (pattern.startsWith('+.')) return 2;
  if (pattern.startsWith('.')) return 1;
  if (pattern.includes('*')) return 0;
  return 3;
}

/**
 * 判断域名规则（精确/通配）是否匹配节点域名集合，忽略大小写
 *
 * @param {string} pattern 域名规则（精确、+. 后缀、. 后缀或 * 通配）
 * @param {string|Set<string>} domains 节点域名集合（单个域名或集合）
 */
function matchDomainPattern(pattern, domains) {
  pattern = pattern.toLowerCase();

  // 精确匹配
  if (!pattern.includes('*') && !pattern.startsWith('+.') && !pattern.startsWith('.')) {
    return typeof domains === 'string'
      ? domains.toLowerCase() === pattern
      : [...domains].some((d) => d.toLowerCase() === pattern);
  }

  const domainList = typeof domains === 'string' ? [domains.toLowerCase()] : [...domains].map((d) => d.toLowerCase());

  // +.example.com
  if (pattern.startsWith('+.')) {
    const suffix = pattern.slice(2);
    return domainList.some((domain) => domain === suffix || domain.endsWith(`.${suffix}`));
  }

  // .example.com
  if (pattern.startsWith('.')) {
    const suffix = pattern.slice(1);
    return domainList.some((domain) => domain !== suffix && domain.endsWith(`.${suffix}`));
  }

  // *.example.com、example.*.com 等
  const patternParts = pattern.split('.');
  return domainList.some((domain) => {
    const domainParts = domain.split('.');
    return (
      patternParts.length === domainParts.length &&
      patternParts.every((part, index) => part === '*' || part === domainParts[index])
    );
  });
}

/**
 * 预编译节点域名集合，返回「规则模式 → 是否命中」的匹配函数。
 * 精确 / `+.` / `.` 三类模式查预建集合；通配模式按「段数 + 通配位之后的固定后缀」分组后逐段比对，
 * 避免每个模式都遍历一遍整个域名集合（节点多时由 O(模式 × 域名) 降为近似 O(模式)）
 *
 * @param {Iterable<string>} domains 节点域名集合
 */
function createDomainMatcher(domains) {
  const exact = new Set();
  const suffixes = new Set();
  const properSuffixes = new Set();
  const splitDomains = [];

  for (const raw of domains) {
    const domain = raw.toLowerCase();
    if (exact.has(domain)) continue;
    exact.add(domain);
    const parts = domain.split('.');
    splitDomains.push(parts);
    suffixes.add(domain);
    for (let i = 1; i < parts.length; i++) {
      const suffix = parts.slice(i).join('.');
      suffixes.add(suffix);
      properSuffixes.add(suffix);
    }
  }

  let wildcardIndex = null;
  const candidatesOf = (key) => {
    if (!wildcardIndex) {
      wildcardIndex = new Map();
      for (const parts of splitDomains) {
        for (let i = 0; i <= parts.length; i++) {
          const indexKey = `${parts.length}:${parts.slice(i).join('.')}`;
          const list = wildcardIndex.get(indexKey);
          if (list) list.push(parts);
          else wildcardIndex.set(indexKey, [parts]);
        }
      }
    }
    return wildcardIndex.get(key) || [];
  };

  return (rawPattern) => {
    const pattern = String(rawPattern).toLowerCase();
    if (pattern.startsWith('+.')) return suffixes.has(pattern.slice(2));
    if (pattern.startsWith('.')) return properSuffixes.has(pattern.slice(1));
    if (!pattern.includes('*')) return exact.has(pattern);

    const patternParts = pattern.split('.');
    const key = `${patternParts.length}:${patternParts.slice(patternParts.lastIndexOf('*') + 1).join('.')}`;
    return candidatesOf(key).some((parts) =>
      patternParts.every((part, index) => part === '*' || part === parts[index]),
    );
  };
}

/**
 * 预编译 hosts 条目，返回「域名 → 命中条目」的查找函数。
 * 精确 / `+.` / `.` 三类按模式建索引，通配模式保底逐个比对；
 * 同类型命中时取 hosts 中靠前者，与「按优先级排序后线性查找」的结果保持一致。
 * 入参需已按 hostSpecificity 降序排列（同一键只保留最先出现的一条）
 *
 * @param {Array<[string, string|string[]]>} hostEntries 按 hostSpecificity 降序排列的 hosts 条目列表
 */
function createHostFinder(hostEntries) {
  const exact = new Map();
  const plus = new Map();
  const dot = new Map();
  const wildcards = [];

  hostEntries.forEach((entry, index) => {
    const pattern = entry[0].toLowerCase();
    const level = hostSpecificity(pattern);
    if (level === 0) {
      wildcards.push(entry);
      return;
    }
    const [map, key] =
      level === 3 ? [exact, pattern] : level === 2 ? [plus, pattern.slice(2)] : [dot, pattern.slice(1)];
    if (!map.has(key)) map.set(key, { entry, index });
  });

  const firstOf = (map, keys) => {
    let found = null;
    for (const key of keys) {
      const item = map.get(key);
      if (item && (!found || item.index < found.index)) found = item;
    }
    return found?.entry;
  };

  return (domain) => {
    const exactEntry = exact.get(domain)?.entry;
    if (exactEntry) return exactEntry;

    const parts = domain.split('.');
    const suffixes = parts.map((_, i) => parts.slice(i).join('.'));
    return (
      firstOf(plus, suffixes) ??
      firstOf(dot, suffixes.slice(1)) ??
      wildcards.find(([pattern]) => matchDomainPattern(pattern, domain))
    );
  };
}

/**
 * 根据订阅 hosts 映射改写节点 server，改写后无需再复制 hosts 进新配置。
 * 支持链式映射（如 a: b、b: c 时节点 a 改写为 c）；
 * 回环映射（a: b、b: a）由内核校验拒绝，此处仅以已访问集合防御性终止
 *
 * @param {object[]} proxies 代理节点列表
 * @param {object} hosts 订阅配置中的 hosts 映射
 */
function applyHostsToProxies(proxies, hosts) {
  if (!hosts || typeof hosts !== 'object') return proxies;

  const hostEntries = Object.entries(hosts)
    .filter(
      ([, value]) => (typeof value === 'string' && value.length > 0) || (Array.isArray(value) && value.length > 0),
    )
    .sort((a, b) => hostSpecificity(b[0]) - hostSpecificity(a[0]));

  if (hostEntries.length === 0) return proxies;

  const targetOf = (value) => {
    if (Array.isArray(value)) value = value.find((v) => typeof v === 'string' && v.length > 0);
    return typeof value === 'string' && value.length > 0 ? value : null;
  };

  const findHost = createHostFinder(hostEntries);
  const resolveCache = new Map();
  const resolve = (server) => {
    const cached = resolveCache.get(server);
    if (cached !== undefined) return cached;

    const seen = new Set();
    let current = server.toLowerCase();
    let result = server;
    while (!seen.has(current)) {
      seen.add(current);
      const entry = findHost(current);
      const target = entry && targetOf(entry[1]);
      if (!target) break;
      result = target;
      current = target.toLowerCase();
    }
    resolveCache.set(server, result);
    return result;
  };

  return proxies.map((proxy) => {
    if (typeof proxy.server !== 'string') return proxy;
    const server = resolve(proxy.server);
    if (server === proxy.server) return proxy;

    return { ...proxy, server };
  });
}

/**
 * 剥离 DNS 地址的 # 策略组后缀；
 * 参数包含 direct 或 直连 时，强制改为 #DIRECT；
 * 前缀为空（如仅写了 #DIRECT）时返回空串，避免无效条目被当成私有 DNS 保留
 *
 * @param {string} dns 带 #策略组 后缀的 DNS 地址
 */
function stripDnsSuffix(dns) {
  const str = String(dns);
  const hashIndex = str.indexOf('#');
  if (hashIndex === -1) return str;

  const prefix = str.slice(0, hashIndex).trim();
  if (prefix.length === 0) return '';

  const suffix = str
    .slice(hashIndex + 1)
    .toLowerCase()
    .trim();

  if (suffix.includes('direct') || suffix.includes('直连')) return prefix + '#DIRECT';

  return prefix;
}

/**
 * 判断节点 server 是否为 IP 地址（IPv4 / IPv6），用于从节点域名集合中排除 IP 类型的 server。
 * 严格校验：IPv4 每段 0-255 且不允许前导零；IPv6 支持压缩写法、方括号、zone id 与内嵌 IPv4。
 *
 * @param {string} server 节点 server 值（IP 或域名）
 */
function isIpAddress(server) {
  if (typeof server !== 'string') return false;
  const value = server.trim();
  if (value.length === 0) return false;

  const isIpv4 = (str) => {
    const octets = str.split('.');
    return octets.length === 4 && octets.every((octet) => /^(?:0|[1-9]\d{0,2})$/.test(octet) && Number(octet) <= 255);
  };

  if (isIpv4(value)) return true;

  let candidate = value;
  if (candidate.startsWith('[') && candidate.endsWith(']')) {
    candidate = candidate.slice(1, -1);
  }
  const zoneIndex = candidate.indexOf('%');
  if (zoneIndex !== -1) {
    const zone = candidate.slice(zoneIndex + 1);
    if (zone.length === 0 || /[\s%]/.test(zone)) return false;
    candidate = candidate.slice(0, zoneIndex);
  }
  if (!candidate.includes(':')) return false;

  const sections = candidate.split('::');
  if (sections.length > 2) return false;

  const countGroups = (section, allowIpv4Tail) => {
    if (section.length === 0) return 0;

    const tokens = section.split(':');
    let groups = 0;

    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      if (i === tokens.length - 1 && allowIpv4Tail && token.includes('.')) {
        if (!isIpv4(token)) return null;
        groups += 2;
      } else if (/^[0-9a-fA-F]{1,4}$/.test(token)) {
        groups += 1;
      } else {
        return null;
      }
    }

    return groups;
  };

  if (sections.length === 2) {
    const headGroups = countGroups(sections[0], false);
    const tailGroups = countGroups(sections[1], true);
    return headGroups !== null && tailGroups !== null && headGroups + tailGroups <= 7;
  }

  return countGroups(candidate, true) === 8;
}

/**
 * 简化节点域名策略：将相同 DNS 的节点域名按后缀归类，至少三段的域名可合并为 . 后缀形式
 *
 * @param {Object<string, string|string[]>} policy 域名到 DNS（单个或列表）的策略映射
 */
function simplifyDomainPolicy(policy) {
  const groups = new Map();

  for (const [domain, dns] of Object.entries(policy)) {
    const dnsKey = JSON.stringify(Array.isArray(dns) ? [...dns].sort() : dns);

    if (domain.startsWith('+.') || domain.startsWith('.') || domain.includes('*')) {
      groups.set(`keep:${domain}`, [{ domain, dns, dnsKey }]);
      continue;
    }

    const parts = domain.split('.');

    if (parts.length < 3) {
      groups.set(`keep:${domain}`, [{ domain, dns, dnsKey }]);
      continue;
    }

    const suffix = parts.slice(-2).join('.');

    if (!groups.has(suffix)) {
      groups.set(suffix, []);
    }

    groups.get(suffix).push({ domain, dns, dnsKey });
  }

  const result = {};

  for (const [suffix, domains] of groups) {
    const firstDnsKey = domains[0].dnsKey;
    const sameDns = domains.every(({ dnsKey }) => dnsKey === firstDnsKey);

    if (domains.length >= 2 && sameDns) {
      result[`.${suffix}`] = domains[0].dns;
    } else {
      for (const { domain, dns } of domains) {
        result[domain] = dns;
      }
    }
  }

  return result;
}

/**
 * IPv6 地址归一化：展开压缩写法、统一小写，便于等价比较（如 2A09:: 与 2a09:0:0:0:0:0:0:0）；
 * 非 IPv6 或非法写法原样返回
 *
 * @param {string} ip IPv6 地址字符串
 */
function canonicalIp(ip) {
  if (typeof ip !== 'string' || !ip.includes(':')) return ip;

  const halves = ip.trim().toLowerCase().split('::');
  if (halves.length > 2) return ip;

  const head = halves[0] ? halves[0].split(':') : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  const fill = 8 - head.length - tail.length;
  if (halves.length === 2 ? fill < 1 : fill !== 0) return ip;

  const groups = [...head, ...Array(halves.length === 2 ? fill : 0).fill('0'), ...tail];
  if (!groups.every((group) => /^[0-9a-f]{1,4}$/.test(group))) return ip;

  const parts = groups.map((group) => parseInt(group, 16).toString(16));
  let bestStart = -1;
  let bestLength = 1;
  for (let i = 0; i < 8;) {
    if (parts[i] !== '0') {
      i++;
      continue;
    }
    let end = i;
    while (end < 8 && parts[end] === '0') end++;
    if (end - i > bestLength) {
      bestStart = i;
      bestLength = end - i;
    }
    i = end;
  }

  if (bestStart < 0) return parts.join(':');
  return `${parts.slice(0, bestStart).join(':')}::${parts.slice(bestStart + bestLength).join(':')}`;
}

/**
 * 统一列表字段写法：数组原样、单值包成数组、空值忽略，并剔除空白项
 *
 * @param {string|string[]|null|undefined} raw 原始字段值（数组、单值或空值）
 */
function toNonEmptyList(raw) {
  return (Array.isArray(raw) ? raw : raw === undefined || raw === null ? [] : [raw]).filter(
    (value) => String(value ?? '').trim() !== '',
  );
}

/**
 * 解析 DNS 地址的 host 与端口，兼容 scheme / userinfo / 方括号 IPv6 / 端口 / 路径 / 查询，
 * 并忽略 #策略组后缀；未写端口时统一按 53 处理
 *
 * @param {string} dns DNS 地址（可带 scheme、端口、路径与 #策略组 后缀）
 */
function parseDnsAddress(dns) {
  const value = String(dns ?? '')
    .trim()
    .toLowerCase()
    .split('#', 1)[0]
    .trim();
  if (value.length === 0) return { host: '', port: '' };

  const schemeMatch = value.match(/^([a-z][a-z0-9+.-]*):\/\//);

  let rest = (schemeMatch ? value.slice(schemeMatch[0].length) : value).split(/[/?]/, 1)[0];
  rest = rest.slice(rest.lastIndexOf('@') + 1);
  if (rest.length === 0) return { host: '', port: '' };

  const bracketed = rest.match(/^\[([^\]]*)\](?::(\d+))?$/);
  if (bracketed) return { host: canonicalIp(bracketed[1]), port: bracketed[2] || '53' };

  if (rest.indexOf(':') === rest.lastIndexOf(':')) {
    const [host, port] = rest.split(':');
    return { host: canonicalIp(host), port: port || '53' };
  }

  return { host: canonicalIp(rest), port: '53' };
}

/**
 * 解析 listen 值（如 127.0.0.1:7874、[::1]:7874），返回归一化后的 { host, port }
 *
 * @param {string} listenValue 配置中的 listen 值（如 127.0.0.1:7874、[::1]:7874）
 */
function parseListenValue(listenValue) {
  if (typeof listenValue !== 'string') return { host: '', port: '' };

  const value = listenValue.trim().toLowerCase();
  if (value.length === 0) return { host: '', port: '' };

  const match = value.match(/^(?:\[([^\]]*)\]|([^:\]]*))(?::(\d+))?$/);
  if (!match) return { host: '', port: '' };

  return { host: canonicalIp((match[1] ?? match[2] ?? '').trim()), port: match[3] ?? '' };
}

/**
 * 回环地址：localhost、127.0.0.0/8、::1、IPv4 映射回环（::ffff:127.0.0.0/104）
 * 与 mihomo 判定对齐（netip.ParseAddr + Unmap + IsLoopback）：
 * - listen 的 preResolve 只精确特判 "localhost"，其余 host 必须是合法 IP；
 * 带点分 IPv4 尾部时先转成两组十六进制，使展开 / 混合压缩写法都能归一到 ::ffff:7fxx:yyyy。
 *
 * @param {string} host 主机名或 IP 地址（可带 zone id）
 */
function isLoopbackHost(host) {
  if (host === 'localhost') return true;

  const isLoopbackIpv4 = (address) => address.startsWith('127.') && isIpAddress(address);
  if (isLoopbackIpv4(host)) return true;
  if (!host.includes(':')) return false;

  const zoneIndex = host.indexOf('%');
  if (zoneIndex !== -1) {
    if (zoneIndex === host.length - 1) return false;
    host = host.slice(0, zoneIndex);
  }

  const lastColon = host.lastIndexOf(':');
  const tail = host.slice(lastColon + 1);
  let normalized = host;
  if (tail.includes('.')) {
    if (!isLoopbackIpv4(tail)) return false;
    const octets = tail.split('.').map(Number);
    const hexTail = `${((octets[0] << 8) | octets[1]).toString(16)}:${((octets[2] << 8) | octets[3]).toString(16)}`;
    normalized = `${host.slice(0, lastColon + 1)}${hexTail}`;
  }

  normalized = canonicalIp(normalized);
  return normalized === '::1' || /^::ffff:7f[0-9a-f]{2}:[0-9a-f]{1,4}$/.test(normalized);
}

/**
 * 判断已解析的 DNS 目标是否指向本地 listen 监听：
 * 1. listen 必须写成 host:port，未写端口时一律不判定为本地监听；
 * 2. DNS 端口需与 listen 端口一致（DNS 未写端口时按 53）；
 * 3. host 与 listen 的 host 相同；或 DNS 为回环地址且 listen 为通配（0.0.0.0 / ::）或回环地址。
 *
 * @param {{ host: string, port: string }} target parseDnsAddress 解析出的 DNS 目标
 * @param {{ host: string, port: string }} listen parseListenValue 解析出的本地监听地址
 */
function isLocalListenTarget(target, listen) {
  if (!listen || listen.port.length === 0) return false;
  if (target.host.length === 0 || target.port !== listen.port) return false;
  if (target.host === listen.host) return true;

  const listenHost = listen.host;
  return (
    isLoopbackHost(target.host) &&
    (listenHost.length === 0 || listenHost === '0.0.0.0' || listenHost === '::' || isLoopbackHost(listenHost))
  );
}

/**
 * 判断 policy 条目的 DNS 配置是否「有且仅有一条且指向本地 listen 监听」，用于 hosts 改写判定
 *
 * @param {string|string[]|null|undefined} dnsValue policy 条目的 DNS 配置（单个或列表）
 * @param {{ host: string, port: string }} listen parseListenValue 解析出的本地监听地址
 */
function isSingleLocalListenDns(dnsValue, listen) {
  const dnsList = toNonEmptyList(dnsValue);
  if (dnsList.length !== 1) return false;

  return isLocalListenTarget(parseDnsAddress(dnsList[0]), listen);
}

/**
 * 判断 DNS 是否应被过滤：system、本地回环地址、指向本地监听、常见公共 DNS
 * listen 为 parseListenValue 的解析结果
 *
 * @param {string} dns 待判断的 DNS 地址
 * @param {{ host: string, port: string }} listen parseListenValue 解析出的本地监听地址
 */
function isCommonDns(dns, listen) {
  const value = String(dns ?? '')
    .trim()
    .toLowerCase();
  if (value.length === 0) return false;
  if (value === 'system' || value === 'system://') return true;

  const target = parseDnsAddress(value);
  if (isLoopbackHost(target.host) || isLocalListenTarget(target, listen)) return true;

  return (
    target.host.length > 0 &&
    (commonDnsIps.has(target.host) || commonDnsKeywords.some((keyword) => target.host.includes(keyword)))
  );
}

/**
 * 构建 DNS 与 hosts：保留私有 DNS、节点域名 policy/fake-ip-filter，并按 hosts 改写节点 server
 * hosts 改写条件（满足任意一个即可）：
 * 1. proxy-server-nameserver 不存在或为空
 * 2. proxy-server-nameserver 有且仅有一个 DNS，且该 DNS 指向本地监听（listen 需写出端口且端口一致；
 *    host 相同，或 DNS 为回环地址且 listen 为通配 0.0.0.0 / :: 或回环地址）
 * 3. 节点域名的 policy 条目有且仅有一条 DNS，且该 DNS 指向本地监听
 *
 * @param {object} config 机场订阅原始配置（读取 dns 与 hosts）
 * @param {object[]} filteredProxies 过滤并标准化后的订阅节点列表
 */
function buildDnsAndHostsConfig(config, filteredProxies) {
  const minimalModeEnabled = ruleOptionsEnable.极简国内外分流模式;

  const originalDnsConfig = config.dns || {};
  const listen = parseListenValue(originalDnsConfig['listen']);

  const proxyServerNameservers = toNonEmptyList(originalDnsConfig['proxy-server-nameserver']);

  const policyEntries = Object.entries({
    ...originalDnsConfig['nameserver-policy'],
    ...originalDnsConfig['proxy-server-nameserver-policy'],
  });

  const originalProxyDomains = new Set(
    filteredProxies
      .filter((proxy) => typeof proxy.server === 'string')
      .map((proxy) => proxy.server.toLowerCase())
      .filter((server) => !isIpAddress(server)),
  );
  const isOriginalProxyDomain = createDomainMatcher(originalProxyDomains);

  const shouldRewriteByProxyNameserver = isSingleLocalListenDns(proxyServerNameservers, listen);

  const shouldRewriteByPolicy = policyEntries.some(
    ([domain, dns]) => isOriginalProxyDomain(domain) && isSingleLocalListenDns(dns, listen),
  );

  const shouldRewriteByHosts =
    proxyServerNameservers.length === 0 || shouldRewriteByProxyNameserver || shouldRewriteByPolicy;

  const mappedProxies = shouldRewriteByHosts ? applyHostsToProxies(filteredProxies, config.hosts) : filteredProxies;

  const proxyDomains = new Set(
    mappedProxies
      .filter((proxy) => typeof proxy.server === 'string')
      .map((proxy) => proxy.server.toLowerCase())
      .filter((server) => !isIpAddress(server)),
  );

  const matchProxyDomain = createDomainMatcher(proxyDomains);

  const privateDns = [
    ...new Set(
      [...toNonEmptyList(originalDnsConfig['nameserver']), ...proxyServerNameservers]
        .map(stripDnsSuffix)
        .filter((dns) => dns.length > 0 && !isCommonDns(dns, listen)),
    ),
  ];

  const nodeDomainPolicies = {};
  for (const [domain, dns] of policyEntries) {
    if (!matchProxyDomain(domain) || dns == null) continue;

    const dnsList = toNonEmptyList(dns)
      .map(stripDnsSuffix)
      .filter((item) => item.length > 0);
    if (dnsList.length === 0 || dnsList.some((item) => isLocalListenTarget(parseDnsAddress(item), listen))) continue;

    nodeDomainPolicies[domain] = Array.isArray(dns) ? dnsList : dnsList[0];
  }

  if (privateDns.length > 0) {
    const coveredPatterns = Object.keys(nodeDomainPolicies);
    for (const domain of proxyDomains) {
      if (!coveredPatterns.some((pattern) => matchDomainPattern(pattern, domain))) {
        nodeDomainPolicies[domain] = privateDns;
      }
    }
  }

  const matchedPolicyDomains = Object.keys(nodeDomainPolicies);
  const proxyServerPolicy =
    proxyDomains.size === matchedPolicyDomains.length &&
    matchedPolicyDomains.every((domain) => proxyDomains.has(domain.toLowerCase()))
      ? simplifyDomainPolicy(nodeDomainPolicies)
      : nodeDomainPolicies;

  const originalFakeIpFilter = toNonEmptyList(originalDnsConfig['fake-ip-filter']);
  const proxyFakeIpFilter = originalFakeIpFilter.filter((pattern) => matchProxyDomain(String(pattern)));

  const dns = {
    enable: true,
    ipv6: true,
    'use-hosts': true,
    'cache-algorithm': 'arc',
    'use-system-hosts': true,
    'enhanced-mode': 'fake-ip',
    'fake-ip-range': '198.18.0.1/15',
    'fake-ip-range6': '2001:2::1/48',
    'fake-ip-filter': [
      'rule-set:private',
      'rule-set:fakeip_filter',
      'rule-set:cn',
      ...(minimalModeEnabled ? [] : ruleOptionsEnable['FCM'] ? ['rule-set:googlefcm'] : []),
      ...proxyFakeIpFilter,
    ],
    'default-nameserver': defaultDns,
    'proxy-server-nameserver': proxyServerDns,
    ...(Object.keys(proxyServerPolicy).length > 0 && {
      'proxy-server-nameserver-policy': proxyServerPolicy,
    }),
    nameserver: foreignDns,
    'nameserver-policy': {
      '*': 'system',
      'rule-set:private': 'system',
      ...buildRuleSetDnsPolicy(),
      'rule-set:cn': chinaDns,
    },
    'direct-nameserver': chinaDns,
    'direct-nameserver-follow-policy': true,
  };

  const hosts = {
    'doh.pub': ['1.12.12.12', '120.53.53.53'],
    'dns.google': ['8.8.8.8', '8.8.4.4'],

    // 解决谷歌商店无法下载的问题
    'services.googleapis.cn': 'services.googleapis.com',

    // 屏蔽哔哩哔哩PCDN，解决访问视频/直播卡顿问题
    '+.mcdn.bilivideo.com': ['0.0.0.0'],
    '+.mcdn.bilivideo.cn': ['0.0.0.0'],
    '+.edge.mountaintoys.cn': ['0.0.0.0'],
    '+.h2.smtcdns.net': ['0.0.0.0'],
  };

  return { dns, hosts, proxies: mappedProxies };
}

// --- 主入口 ---

/**
 * 主入口：覆写机场订阅配置，生成完整 mihomo 配置
 *
 * @param {object} config 机场订阅原始配置
 */
function main(config) {
  normalizeRenamedOptions();

  const newConfig = {};

  const filteredProxies = filterAndNormalizeProxies(config);

  const { customProxies, customProxyNames, customNodeGroup } = buildCustomGroup(filteredProxies);

  const generatedNodeGroups = ruleOptionsEnable.极简国内外分流模式
    ? []
    : buildNodeGroups(filteredProxies, customProxies);

  const {
    globalGroup,
    functionalGroups,
    functionalRules,
    functionalIpRules,
    priorityRules,
    finalRuleProviders,
    chainGroup,
    directGroup,
  } = buildFunctionalGroups(filteredProxies, generatedNodeGroups, { customProxyNames, customNodeGroup });

  const { dns, hosts, proxies: mappedProxies } = buildDnsAndHostsConfig(config, filteredProxies);

  newConfig['dns'] = dns;
  newConfig['hosts'] = hosts;

  newConfig['rules'] = [
    ...priorityRules,
    ...prefixRules,
    ...(ruleOptionsEnable.屏蔽代理QUIC流量 ? blockForeignQuicRules : []),
    ...functionalRules,
    'RULE-SET,geolocation-!cn,默认代理',
    'RULE-SET,cn_ip,直连',
    'RULE-SET,private_ip,DIRECT',
    ...functionalIpRules,
    `MATCH,${ruleOptionsEnable.极简国内外分流模式 ? '默认代理' : '漏网之鱼'}`,
    // 当代理 UDP 流量没有匹配上支持 UDP 的节点时，会继续往 MATCH 后面匹配，内核默认行为是 DIRECT，此处做拒绝处理
    'NETWORK,UDP,REJECT',
  ];

  newConfig['mixed-port'] = 7890;
  // allow-lan 开关在文件顶部 allowLan。开着就必须配 authentication，
  // 否则等于把你家/公司 WiFi 下的 7890 端口对所有人敞开，谁扫到都能免费用你的订阅流量。
  newConfig['allow-lan'] = allowLan;
  newConfig['ipv6'] = true;
  newConfig['mode'] = 'rule';
  newConfig['log-level'] = 'info';
  // allow-lan 为 false 时内核固定监听 127.0.0.1:7890，这个字段不参与计算；
  // 写成 127.0.0.1 只是为了让生成的配置文件读起来不产生歧义。
  newConfig['bind-address'] = allowLan ? '*' : '127.0.0.1';
  if (allowLan) {
    // 内核用 strings.Cut(line, ':') 切分，不含冒号的条目会被静默丢弃、认证器变成 nil，
    // 表现就是「密码白设了、端口依然全开」，而且启动日志一个字都不会提。
    // 这种静默降级太危险，宁可让配置生成直接失败。
    const invalidAuth = lanAuthentication.filter((item) => typeof item !== 'string' || !item.includes(':'));
    if (invalidAuth.length > 0) {
      throw new Error(`lanAuthentication 格式错误，应为 '用户名:密码'：${JSON.stringify(invalidAuth)}`);
    }
    newConfig['authentication'] = [...lanAuthentication];
  }
  newConfig['unified-delay'] = true;
  newConfig['tcp-concurrent'] = true;
  newConfig['keep-alive-interval'] = 60;
  newConfig['find-process-mode'] = 'strict';

  newConfig['external-controller'] = '127.0.0.1:9090';
  newConfig['external-ui'] = 'ui';
  newConfig['external-ui-url'] = 'https://github.com/Zephyruso/zashboard/releases/latest/download/dist.zip';

  newConfig['profile'] = {
    'store-selected': true,
    'store-fake-ip': true,
  };

  newConfig['ntp'] = {
    enable: true,
    'write-to-system': false,
    server: 'ntp.aliyun.com',
    port: 123,
    interval: 360,
  };

  newConfig['tun'] = {
    enable: true,
    // 原脚本这里写的是 'mips'，不是合法值。mihomo 只认 system / gvisor / mixed，
    // 非法值会被静默回落到 gvisor，行为上没炸，但等于你以为自己在用某个栈、其实不是。
    // gvisor：用户态，最稳，兼容性最好。
    // mixed ：TCP 走系统栈、UDP 走 gvisor，性能更好，个别机型会出问题，想压性能就换它。
    stack: 'gvisor',
    'auto-route': true,
    'strict-route': true,
    'auto-redirect': true,
    'auto-detect-interface': true,
    'congestion-controller': 'bbr3',
    'dns-hijack': ['any:53', 'tcp://any:53'],
  };

  newConfig['proxies'] = [...mappedProxies, ...customProxies, ...directProxies];
  newConfig['proxy-groups'] = [
    globalGroup,
    ...functionalGroups,
    ...(customNodeGroup ? [customNodeGroup] : []),
    ...(chainGroup ? [chainGroup] : []),
    directGroup,
    ...generatedNodeGroups,
  ];
  newConfig['rule-providers'] = finalRuleProviders;

  return newConfig;
}
