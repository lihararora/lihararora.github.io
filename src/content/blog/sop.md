---
title: "Same-Origin Policy & the Ways Around"
date: 2015-06-28
topic: security
image: /images/sop.jpeg
---
Same Origin Policy is one of the most important security concepts implemented in all
modern browsers. It is a set of mechanisms which control how a script loaded
from one origin can interact with a resource from another origin. [Mozilla
Developer Network](https://developer.mozilla.org/en-US/docs/Web/Security/Same-origin_policy)
provides a good summary of Same Origin Policy. It generally limits what scripts can read across origins. Sending a request and reading the response are separate operations.

<!--more-->

* Cross-origin writes are typically allowed. Examples are links, redirects and form submissions. A browser may first send a CORS preflight, depending on the method, headers and content type.
* Cross-origin embedding is
typically allowed. Examples are listed in the next section.
* Cross-origin reads are typically not allowed, but read access is often leaked by embedding. For example you can
read the width and height of an embedded image, the actions of an embedded
script, or the availability of an embedded resource.

Thus, it does not prevent against the attacks related to transfer of information
from one origin to another (such as CSRF and clickjacking). The restriction on receiving
information is to prevent malicious web applications to read sensitive
information from other applications. More details on SOP can be found in [part
2 of  Michal Zalewski’s famous Browser Security Handbook](https://code.google.com/archive/p/browsersec/wikis/Part2.wiki).
<br />
<br />

## Exceptions to SOP

Same origin policies define a set of restrictions on several important
functionalities within a web browser including DOM access, XMLHttpRequest,
cookie setting, etc. However, there are a few exceptions - features which are
not subject to same origin checks. Some of these exception are even utilized to
circumvent same origin policy (as discussed in the next section).

HTML can embed resources from another origin with elements such as `<img>`, `<script>` and `<link rel="stylesheet">`. Embedding a resource does not necessarily give a script access to its contents. Browsers also enforce resource-specific checks. For example, [X-Content-Type-Options: nosniff](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Content-Type-Options) blocks scripts and stylesheets with incompatible MIME types. More details can be found at [life outside
same-origin
rules](https://code.google.com/archive/p/browsersec/wikis/Part2.wiki#Life_outside_same-origin_rules)
section of the Browser Security Handbook.

A third-party script included directly in a page can read and modify the page’s DOM. That makes the script provider part of the page’s trust boundary.

## Circumventing SOP

There are many different ways of circumventing
same origin checks and I’ll mention four of them in this section. However, to
keep this post short, I’ll only cover basics of the first two techniques, while
just touching the remaining two techniques. I will also try to include
references for further readings with the techniques.

### JSONP

JSONP is really a simple trick to overcome the XMLHttpRequest same
domain policy. It predates widespread support for CORS. So - instead of using XMLHttpRequest, we have to use `<SCRIPT>` tags in
order for JavaScript to get data from another domain. It requires the
application server to send back a JSON response to the client, wrapped around a
callback method provided by the client. So the `<SCRIPT>` tag is used to make a
GET request to a source (different domain) such as:
`https://www.example.net/sample.php?callback=mycallback`. This returns
back something like: `mycallback({ foo: 'bar' })`. This will invoke the function
`mycallback()` which is already defined on client side and thus your script will be
able read the server response. For more information, read [this discussion on SO](https://stackoverflow.com/questions/2067472/what-is-jsonp-all-about).

There are
some security implications of using JSONP in your application. First, it should
never be used to read sensitive data because this would allow anyone to read
this sensitive information just by including the source (with the call back) in
their page. For private data, use an authenticated JSON endpoint with appropriate access controls.
Second, the callback can be used as a potential XSS (Cross-Site Scripting) vector. As JSONP is really
JavaScript, it can do everything else JavaScript can do, so you need to trust
the provider of the JSONP data.  More details can be [found here](http://homakov.blogspot.com/2013/02/are-you-sure-you-use-jsonp-properly.html).

### Cross-Origin Resource Sharing (CORS)

[CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS) lets a server specify which other origins may read a response in the browser. A wildcard origin does not allow a script to read a response when the credentials mode is `include`. A server that reflects arbitrary origins and permits credentials may expose private data.

A browser can still send some cross-origin requests even if the response is unreadable. Sites should separately protect state-changing actions against [cross-site request forgery](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html).

### window.postMessage() method

`window.postMessage`, when called, causes a
MessageEvent to be dispatched at the target window when any pending script that
must be executed completes (e.g. remaining event handlers if window.postMessage
is called from an event handler, previously-set pending timeouts, etc.).

*The MessageEvent has the type message, a data property which is set to the string
value of the first argument provided to window.postMessage, an origin property
corresponding to the origin of the main document in the window calling
window.postMessage at the time window.postMessage was called, and a source
property which is the window from which window.postMessage is called.*

Source: [Mozilla Developer Network](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage).

### Reverse Proxy method

Setting up a simple reverse proxy on the server, will
allow the browser to use relative paths for the Ajax requests, while the server
would be acting as a proxy to any remote location. For example, the browser
would be able to request */ajax/test.xml* as a relative URL, but the server would
serve this by acting as a proxy to `https://other.example/ajax/test.xml`. One
interesting feature of the this method is that the reverse proxy can easily
distribute requests towards multiple back-ends, thus acting as a load balancer.
<br />
<br />
Feel free to [email me](mailto:contact@rahilarora.com), if you want me to share something specific or need any advice/help. Please feel free to do the same or leave a comment below, if you have any advice for me or any comment regarding anything on this website. *We are all here to learn. That's what life is all about!*
