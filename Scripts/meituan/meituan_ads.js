
let requestUrl = $request.url;
let responseBody = $response.body;

let obj = JSON.parse(responseBody);

// https://ordercenter.meituan.com/ordercenter/user/showOrderDetail url script-response-body https://raw.githubusercontent.com/emby999/wool_scripts/main/Scripts/meituan/meituan_ads.js
if (requestUrl.includes("/ordercenter/user/showOrderDetail")) {
  obj.data.partnerData.poiStatus = 0;
  console.log('设置poiStatus为0💕');
}

$done({body: JSON.stringify(obj)});
