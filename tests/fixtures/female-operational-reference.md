This is the frozen native garment used by the measured second-portrait assertions in `government-easy-reference.test.js`.

SHA-256: `3c5dc5878b58d5baa6cef8a9a70ec9ceb5d9c0fa64a56c8bf1ca04484ec812e4`.

The reference copy was retained in the earlier local review checkout. It matches the existing measured collar, chest and ribbon coordinates within their original three-pixel tolerance. The current production asset has different transparent padding; using that mutable file changed the test input while keeping the old reference coordinates. The test now freezes its reference input and retains all original coordinate and size assertions. Production assets and placement functions are unchanged.
