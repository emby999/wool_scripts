$ = new Env("微博超话")
const TOKEN_KEY = "fmz200_weibotalk_token"

if ($request && $request.method != 'OPTIONS') {
  const url = $request.url

  // 拦截超话关注列表请求: POST flowlist, body含 fid=232478_-_super_topic_followed
  if (url.includes('/2/flowlist') && $request.body &&
      $request.body.includes('fid=232478_-_super_topic_followed')) {
    handleListCapture(url, $request.headers, $request.body)
  }
  // 拦截签到请求: GET page/button, URL含 active_checkin
  else if (url.includes('page/button') && url.includes('active_checkin')) {
    handleCheckinCapture(url, $request.headers)
  }
}

$.done()

function handleListCapture(url, headers, body) {
  const userId = getHeader(headers, 'x-log-uid') || 'unknown'
  let tokens = JSON.parse($.getdata(TOKEN_KEY) || "[]")

  let token = tokens.find(t => t.userId === userId)
  let firstCapture = !token
  if (!token) {
    token = {
      userId: userId,
      tokenUrl: "",
      tokenHeaders: "",
      tokenBody: "",
      checkinurl: "",
      checkinHeaders: ""
    }
    tokens.push(token)
  }
  // 已有第一页时，不拿上拉加载的 loadMore 覆盖。
  const incomingFirstPage = isTopicListFirstPage(body)
  const storedFirstPage = isTopicListFirstPage(token.tokenBody)
  if (token.tokenBody && storedFirstPage && !incomingFirstPage) {
    console.log(`🔁已有超话列表第一页 [${userId}]，跳过 loadMore`)
    return
  }
  token.tokenUrl = url
  token.tokenHeaders = JSON.stringify(headers)
  token.tokenBody = body

  $.setdata(JSON.stringify(tokens), TOKEN_KEY)
  if (firstCapture) {
    $.msg("微博超话", `✅获取已关注超话列表成功 [${userId}]`, "✨接下来，请点进一个超话进行签到\n如果没有签到的超话，请关注新的进行签到。")
  } else {
    console.log(`🔁已用最新超话列表请求覆盖 [${userId}]`)
  }
}

function handleCheckinCapture(url, headers) {
  const userId = getHeader(headers, 'x-log-uid') || 'unknown'
  let tokens = JSON.parse($.getdata(TOKEN_KEY) || "[]")

  let token = tokens.find(t => t.userId === userId)
  if (token) {
    const firstCheckin = !token.checkinurl
    token.checkinurl = url
    token.checkinHeaders = JSON.stringify(headers)
    $.setdata(JSON.stringify(tokens), TOKEN_KEY)
    if (firstCheckin) {
      $.msg("微博超话", `🎉获取超话签到链接成功 [${userId}]`, `若之前已弹出【获取已关注列表成功】的通知，那么已完成当前账号cookie获取。\n🚨若你只需要签到1个账号，请现在去关闭获取cookie的脚本或重写。`)
    } else {
      console.log(`🔁已用最新签到请求覆盖 [${userId}]`)
    }
  } else {
    $.msg("微博超话", "❌请先获取超话列表链接", "请先打开微博 → 我的 → 超话社区 → 我的 → 关注")
  }
}

function isTopicListFirstPage(body) {
  if (!body) return false
  return /(?:^|&)taskType=refresh(?:&|$)/.test(body) || /(?:^|&)invokeType=init(?:&|$)/.test(body)
}

function getHeader(headers, name) {
  if (!headers) return ''
  const lower = name.toLowerCase()
  for (const key in headers) {
    if (key.toLowerCase() === lower) return headers[key]
  }
  return ''
}

//@Chavy
function Env(s) {
  this.name = s, this.data = null, this.logs = [], this.isSurge = (() => "undefined" != typeof $httpClient), this.isQuanX = (() => "undefined" != typeof $task), this.isNode = (() => "undefined" != typeof module && !!module.exports), this.log = ((...s) => {
    this.logs = [...this.logs, ...s], s ? console.log(s.join("\n")) : console.log(this.logs.join("\n"))
  }), this.msg = ((s = this.name, t = "", i = "") => {
    this.isSurge() && $notification.post(s, t, i), this.isQuanX() && $notify(s, t, i);
    const e = ["", "==============\ud83d\udce3\u7cfb\u7edf\u901a\u77e5\ud83d\udce3=============="];
    s && e.push(s), t && e.push(t), i && e.push(i), console.log(e.join("\n"))
  }), this.getdata = (s => {
    if (this.isSurge()) return $persistentStore.read(s);
    if (this.isQuanX()) return $prefs.valueForKey(s);
    if (this.isNode()) {
      const t = "box.dat";
      return this.fs = this.fs ? this.fs : require("fs"), this.fs.existsSync(t) ? (this.data = JSON.parse(this.fs.readFileSync(t)), this.data[s]) : null
    }
  }), this.setdata = ((s, t) => {
    if (this.isSurge()) return $persistentStore.write(s, t);
    if (this.isQuanX()) return $prefs.setValueForKey(s, t);
    if (this.isNode()) {
      const i = "box.dat";
      return this.fs = this.fs ? this.fs : require("fs"), !!this.fs.existsSync(i) && (this.data = JSON.parse(this.fs.readFileSync(i)), this.data[t] = s, this.fs.writeFileSync(i, JSON.stringify(this.data)), !0)
    }
  }), this.wait = ((s, t = s) => i => setTimeout(() => i(), Math.floor(Math.random() * (t - s + 1) + s))), this.get = ((s, t) => this.send(s, "GET", t)), this.post = ((s, t) => this.send(s, "POST", t)), this.send = ((s, t, i) => {
    if (this.isSurge()) {
      const e = "POST" == t ? $httpClient.post : $httpClient.get;
      e(s, (s, t, e) => {
        t && (t.body = e, t.statusCode = t.status), i(s, t, e)
      })
    }
    this.isQuanX() && (s.method = t, $task.fetch(s).then(s => {
      s.status = s.statusCode, i(null, s, s.body)
    }, s => i(s.error, s, s))), this.isNode() && (this.request = this.request ? this.request : require("request"), s.method = t, s.gzip = !0, this.request(s, (s, t, e) => {
      t && (t.status = t.statusCode), i(null, t, e)
    }))
  }), this.done = ((s = {}) => this.isNode() ? null : $done(s))
}
