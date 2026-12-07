
let body = $response.body;
let obj = JSON.parse(body);

if (obj.data?.list) {
  obj.data.list.forEach(function (item) {
    item.cardType = "2";
    item.tag = "";
  });
}

$done({body: JSON.stringify(obj)});
