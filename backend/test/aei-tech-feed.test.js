const test=require('node:test');const assert=require('node:assert/strict');
const {feedDocument,feedSecurityPolicy}=require('../utils/aeiTechFeed');
test('the wrapper fixes the public account and accepts only the two known themes',()=>{
 const html=feedDocument('dark');assert.match(html,/data-theme="dark"/);assert.match(html,/https:\/\/x.com\/AEItech/);
 assert.match(feedDocument('<script>alert(1)</script>'),/data-theme="light"/);
 assert.doesNotMatch(html,/Authorization|Bearer|TOGETHER|DATABASE|sessionStorage|localStorage/);assert.match(html,/aei-tech-feed:ready/);
});
test('the embed permits only configured frame parents and X resources',()=>{
 const policy=feedSecurityPolicy(['https://frontend.example/','javascript:alert(1)','not a URL','https://frontend.example']);
 assert.match(policy,/frame-ancestors https:\/\/frontend.example;/);
 assert.match(policy,/connect-src https:\/\/\*\.twitter.com https:\/\/\*\.x.com https:\/\/\*\.twimg.com;/);
 assert.doesNotMatch(policy,/javascript:|not a URL/);assert.match(feedSecurityPolicy([]),/frame-ancestors 'none'/);
});
