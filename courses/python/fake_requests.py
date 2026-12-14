"""A stand-in for the `requests` library, for this course only.

The real `requests` talks to the internet. This one never does: it answers from the
fixed list below, so lessons give the same result every time and work offline.
The worker (py-worker.js) saves this file as "requests.py", so lesson code writes
`import requests` and uses it the way real code does:

    requests.get(url, params=..., headers=..., timeout=...)
    requests.post(url, json=..., headers=..., timeout=...)
    response.status_code, .ok, .reason, .text, .url, .headers
    response.json(), response.raise_for_status()
    requests.RequestException, .HTTPError, .ConnectionError, .Timeout

Sites it knows:
    https://shop.example.test/    200
    https://blog.example.test/    404
    https://docs.example.test/    500
    https://slow.example.test/    needs 30 seconds to answer
    https://down.example.test/    can't be reached
    https://api.example.test/...  a small JSON API, see _api() below

Course-only extras (the real library has neither): `_calls` lists every request made
in this run, so lesson checks can see what was sent, and `_reset()` empties it.
"""
import json as _json
from urllib.parse import parse_qsl, urlencode, urlsplit

GOOD_TOKEN = "test-token-123"
READ_ONLY_TOKEN = "read-only-token-456"
SLOW_SECONDS = 30

_calls = []
_next_id = [4]


def _reset():
    _calls.clear()
    _next_id[0] = 4


class RequestException(Exception):
    """Parent of every error this module raises."""


class HTTPError(RequestException):
    """Raised by response.raise_for_status() for a 4xx or 5xx status."""


class ConnectionError(RequestException):  # same name as in the real library
    """No answer at all: the server could not be reached."""


class Timeout(RequestException):
    """The server did not answer within the timeout."""


class JSONDecodeError(RequestException, ValueError):
    """response.json() was called on a body that is not JSON."""


class exceptions:
    """So that requests.exceptions.Timeout works, as in the real library."""

    RequestException = RequestException
    HTTPError = HTTPError
    ConnectionError = ConnectionError
    Timeout = Timeout
    JSONDecodeError = JSONDecodeError


_REASONS = {
    200: "OK", 201: "Created", 400: "Bad Request", 401: "Unauthorized", 403: "Forbidden",
    404: "Not Found", 405: "Method Not Allowed", 429: "Too Many Requests",
    500: "Internal Server Error", 503: "Service Unavailable",
}

_NOT_JSON = object()


class Response:
    def __init__(self, status_code, url, text=None, data=_NOT_JSON, headers=None):
        self.status_code = status_code
        self.url = url
        self.reason = _REASONS.get(status_code, "")
        self.headers = dict(headers or {})
        self._data = data
        if data is _NOT_JSON:
            self.text = text or ""
            self.headers.setdefault("Content-Type", "text/html")
        else:
            self.text = _json.dumps(data)
            self.headers.setdefault("Content-Type", "application/json")

    @property
    def ok(self):
        return self.status_code < 400

    def json(self):
        if self._data is _NOT_JSON:
            raise JSONDecodeError("Expecting value: line 1 column 1 (char 0)")
        return _json.loads(self.text)  # a fresh copy every time

    def raise_for_status(self):
        if 400 <= self.status_code < 500:
            raise HTTPError(f"{self.status_code} Client Error: {self.reason} for url: {self.url}")
        if self.status_code >= 500:
            raise HTTPError(f"{self.status_code} Server Error: {self.reason} for url: {self.url}")

    def __bool__(self):
        return self.ok

    def __repr__(self):
        return f"<Response [{self.status_code}]>"


_SITES = [
    {"id": 1, "site": "shop.example.test", "active": True},
    {"id": 2, "site": "blog.example.test", "active": False},
    {"id": 3, "site": "docs.example.test", "active": True},
]

_RESULTS = [
    {"site": "shop.example.test", "status": 200, "seconds": 0.4},
    {"site": "blog.example.test", "status": 404, "seconds": 1.3},
    {"site": "docs.example.test", "status": 500, "seconds": 2.6},
]


def _auth_problem(headers):
    """None if the request carries a known token, or the text of the problem."""
    value = None
    for name, header_value in (headers or {}).items():
        if str(name).lower() == "authorization":
            value = str(header_value)
    if value is None:
        return "missing token"
    if not value.startswith("Bearer "):
        return "expected the header Authorization: Bearer <token>"
    if value[len("Bearer "):] not in (GOOD_TOKEN, READ_ONLY_TOKEN):
        return "invalid token"
    return None


def _api(method, path, query, headers, body, url):
    def reply(status, data, extra_headers=None):
        return Response(status, url, data=data, headers=extra_headers)

    if path == "/health":
        return Response(200, url, text="ok", headers={"Content-Type": "text/plain"})
    if path == "/busy":
        return reply(503, {"error": "try again later"})
    if path == "/limited":
        return reply(429, {"error": "too many requests"}, {"Retry-After": "30"})

    if path == "/sites":
        if method != "GET":
            return reply(405, {"error": "use GET here"})
        sites = _SITES
        if "active" in query:
            wanted = query["active"].lower() == "true"
            sites = [entry for entry in _SITES if entry["active"] == wanted]
        return reply(200, sites)

    if path.startswith("/sites/"):
        found = [entry for entry in _SITES if str(entry["id"]) == path[len("/sites/"):]]
        if not found:
            return reply(404, {"error": "site not found"})
        return reply(200, found[0])

    if path == "/results":
        problem = _auth_problem(headers)
        if problem:
            return reply(401, {"error": problem})
        if method == "GET":
            return reply(200, {"results": _RESULTS})
        if method == "POST":
            if f"Bearer {READ_ONLY_TOKEN}" in [str(v) for v in headers.values()]:
                return reply(403, {"error": "this token can only read"})
            if not isinstance(body, dict) or "site" not in body:
                return reply(400, {"error": "site is required"})
            new_id = _next_id[0]
            _next_id[0] += 1
            return reply(201, {"saved": True, "id": new_id})
        return reply(405, {"error": "use GET or POST here"})

    return reply(404, {"error": "no such endpoint"})


def _send(method, url, params=None, headers=None, json=None, timeout=None):
    _calls.append({"method": method, "url": url, "params": params, "headers": headers,
                   "json": json, "timeout": timeout})
    parts = urlsplit(str(url))
    if parts.scheme not in ("http", "https") or not parts.hostname:
        raise RequestException(f"Invalid URL {url!r}: it should start with https://")
    host = parts.hostname
    path = parts.path or "/"
    query = dict(parse_qsl(parts.query))
    query.update({str(key): str(value) for key, value in (params or {}).items()})
    full_url = f"{parts.scheme}://{host}{path}" + ("?" + urlencode(query) if query else "")

    if host == "down.example.test":
        raise ConnectionError(f"Could not connect to {host}")
    if host == "slow.example.test" or (host == "api.example.test" and path == "/slow"):
        if timeout is not None and timeout < SLOW_SECONDS:
            raise Timeout(f"{host} did not answer within {timeout} seconds")
        return Response(200, full_url, text="<h1>Slow</h1>")
    if host == "shop.example.test":
        return Response(200, full_url, text="<h1>Shop</h1>")
    if host == "blog.example.test":
        return Response(404, full_url, text="Not Found")
    if host == "docs.example.test":
        return Response(500, full_url, text="Internal Server Error")
    if host == "api.example.test":
        return _api(method, path, query, headers or {}, json, full_url)
    raise ConnectionError(f"Could not find the host {host}")


def get(url, params=None, headers=None, timeout=None):
    return _send("GET", url, params=params, headers=headers, timeout=timeout)


def post(url, json=None, params=None, headers=None, timeout=None):
    return _send("POST", url, params=params, headers=headers, json=json, timeout=timeout)
