let req_path = $request.path;

if (req_path && req_path.includes("?")) {
  req_path = req_path.substring(0, req_path.index("?"));
}

// 还可以修改headers

$done({path: req_path});
