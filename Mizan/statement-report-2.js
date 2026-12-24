/* Selectable, on-device A4 statement for current accounts only. The
   pinned PDF/font bundle loads lazily and is available in the offline shell. */
window.MizanStatement=(()=>{
  'use strict';
  /* pako inflater license:
(The MIT License)

Copyright (C) 2014-2017 by Vitaly Puzrin and Andrei Tuputcyn

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

  */
  const inflateStatementAssets=(()=>{const exports={},module={exports};
!function(e){if("object"==typeof exports&&"undefined"!=typeof module)module.exports=e();else if("function"==typeof define&&define.amd)define([],e);else{("undefined"!=typeof window?window:"undefined"!=typeof global?global:"undefined"!=typeof self?self:this).pako=e()}}(function(){return function r(o,s,f){function l(t,e){if(!s[t]){if(!o[t]){var i="function"==typeof require&&require;if(!e&&i)return i(t,!0);if(d)return d(t,!0);var n=new Error("Cannot find module '"+t+"'");throw n.code="MODULE_NOT_FOUND",n}var a=s[t]={exports:{}};o[t][0].call(a.exports,function(e){return l(o[t][1][e]||e)},a,a.exports,r,o,s,f)}return s[t].exports}for(var d="function"==typeof require&&require,e=0;e<f.length;e++)l(f[e]);return l}({1:[function(e,t,i){"use strict";var n="undefined"!=typeof Uint8Array&&"undefined"!=typeof Uint16Array&&"undefined"!=typeof Int32Array;i.assign=function(e){for(var t,i,n=Array.prototype.slice.call(arguments,1);n.length;){var a=n.shift();if(a){if("object"!=typeof a)throw new TypeError(a+"must be non-object");for(var r in a)t=a,i=r,Object.prototype.hasOwnProperty.call(t,i)&&(e[r]=a[r])}}return e},i.shrinkBuf=function(e,t){return e.length===t?e:e.subarray?e.subarray(0,t):(e.length=t,e)};var a={arraySet:function(e,t,i,n,a){if(t.subarray&&e.subarray)e.set(t.subarray(i,i+n),a);else for(var r=0;r<n;r++)e[a+r]=t[i+r]},flattenChunks:function(e){var t,i,n,a,r,o;for(t=n=0,i=e.length;t<i;t++)n+=e[t].length;for(o=new Uint8Array(n),t=a=0,i=e.length;t<i;t++)r=e[t],o.set(r,a),a+=r.length;return o}},r={arraySet:function(e,t,i,n,a){for(var r=0;r<n;r++)e[a+r]=t[i+r]},flattenChunks:function(e){return[].concat.apply([],e)}};i.setTyped=function(e){e?(i.Buf8=Uint8Array,i.Buf16=Uint16Array,i.Buf32=Int32Array,i.assign(i,a)):(i.Buf8=Array,i.Buf16=Array,i.Buf32=Array,i.assign(i,r))},i.setTyped(n)},{}],2:[function(e,t,i){"use strict";var f=e("./common"),a=!0,r=!0;try{String.fromCharCode.apply(null,[0])}catch(e){a=!1}try{String.fromCharCode.apply(null,new Uint8Array(1))}catch(e){r=!1}for(var l=new f.Buf8(256),n=0;n<256;n++)l[n]=252<=n?6:248<=n?5:240<=n?4:224<=n?3:192<=n?2:1;function d(e,t){if(t<65534&&(e.subarray&&r||!e.subarray&&a))return String.fromCharCode.apply(null,f.shrinkBuf(e,t));for(var i="",n=0;n<t;n++)i+=String.fromCharCode(e[n]);return i}l[254]=l[254]=1,i.string2buf=function(e){var t,i,n,a,r,o=e.length,s=0;for(a=0;a<o;a++)55296==(64512&(i=e.charCodeAt(a)))&&a+1<o&&56320==(64512&(n=e.charCodeAt(a+1)))&&(i=65536+(i-55296<<10)+(n-56320),a++),s+=i<128?1:i<2048?2:i<65536?3:4;for(t=new f.Buf8(s),a=r=0;r<s;a++)55296==(64512&(i=e.charCodeAt(a)))&&a+1<o&&56320==(64512&(n=e.charCodeAt(a+1)))&&(i=65536+(i-55296<<10)+(n-56320),a++),i<128?t[r++]=i:(i<2048?t[r++]=192|i>>>6:(i<65536?t[r++]=224|i>>>12:(t[r++]=240|i>>>18,t[r++]=128|i>>>12&63),t[r++]=128|i>>>6&63),t[r++]=128|63&i);return t},i.buf2binstring=function(e){return d(e,e.length)},i.binstring2buf=function(e){for(var t=new f.Buf8(e.length),i=0,n=t.length;i<n;i++)t[i]=e.charCodeAt(i);return t},i.buf2string=function(e,t){var i,n,a,r,o=t||e.length,s=new Array(2*o);for(i=n=0;i<o;)if((a=e[i++])<128)s[n++]=a;else if(4<(r=l[a]))s[n++]=65533,i+=r-1;else{for(a&=2===r?31:3===r?15:7;1<r&&i<o;)a=a<<6|63&e[i++],r--;1<r?s[n++]=65533:a<65536?s[n++]=a:(a-=65536,s[n++]=55296|a>>10&1023,s[n++]=56320|1023&a)}return d(s,n)},i.utf8border=function(e,t){var i;for((t=t||e.length)>e.length&&(t=e.length),i=t-1;0<=i&&128==(192&e[i]);)i--;return i<0?t:0===i?t:i+l[e[i]]>t?i:t}},{"./common":1}],3:[function(e,t,i){"use strict";t.exports=function(e,t,i,n){for(var a=65535&e|0,r=e>>>16&65535|0,o=0;0!==i;){for(i-=o=2e3<i?2e3:i;r=r+(a=a+t[n++]|0)|0,--o;);a%=65521,r%=65521}return a|r<<16|0}},{}],4:[function(e,t,i){"use strict";t.exports={Z_NO_FLUSH:0,Z_PARTIAL_FLUSH:1,Z_SYNC_FLUSH:2,Z_FULL_FLUSH:3,Z_FINISH:4,Z_BLOCK:5,Z_TREES:6,Z_OK:0,Z_STREAM_END:1,Z_NEED_DICT:2,Z_ERRNO:-1,Z_STREAM_ERROR:-2,Z_DATA_ERROR:-3,Z_BUF_ERROR:-5,Z_NO_COMPRESSION:0,Z_BEST_SPEED:1,Z_BEST_COMPRESSION:9,Z_DEFAULT_COMPRESSION:-1,Z_FILTERED:1,Z_HUFFMAN_ONLY:2,Z_RLE:3,Z_FIXED:4,Z_DEFAULT_STRATEGY:0,Z_BINARY:0,Z_TEXT:1,Z_UNKNOWN:2,Z_DEFLATED:8}},{}],5:[function(e,t,i){"use strict";var s=function(){for(var e,t=[],i=0;i<256;i++){e=i;for(var n=0;n<8;n++)e=1&e?3988292384^e>>>1:e>>>1;t[i]=e}return t}();t.exports=function(e,t,i,n){var a=s,r=n+i;e^=-1;for(var o=n;o<r;o++)e=e>>>8^a[255&(e^t[o])];return-1^e}},{}],6:[function(e,t,i){"use strict";t.exports=function(){this.text=0,this.time=0,this.xflags=0,this.os=0,this.extra=null,this.extra_len=0,this.name="",this.comment="",this.hcrc=0,this.done=!1}},{}],7:[function(e,t,i){"use strict";t.exports=function(e,t){var i,n,a,r,o,s,f,l,d,c,u,h,b,m,w,k,_,g,v,p,x,y,S,E,Z;i=e.state,n=e.next_in,E=e.input,a=n+(e.avail_in-5),r=e.next_out,Z=e.output,o=r-(t-e.avail_out),s=r+(e.avail_out-257),f=i.dmax,l=i.wsize,d=i.whave,c=i.wnext,u=i.window,h=i.hold,b=i.bits,m=i.lencode,w=i.distcode,k=(1<<i.lenbits)-1,_=(1<<i.distbits)-1;e:do{b<15&&(h+=E[n++]<<b,b+=8,h+=E[n++]<<b,b+=8),g=m[h&k];t:for(;;){if(h>>>=v=g>>>24,b-=v,0===(v=g>>>16&255))Z[r++]=65535&g;else{if(!(16&v)){if(0==(64&v)){g=m[(65535&g)+(h&(1<<v)-1)];continue t}if(32&v){i.mode=12;break e}e.msg="invalid literal/length code",i.mode=30;break e}p=65535&g,(v&=15)&&(b<v&&(h+=E[n++]<<b,b+=8),p+=h&(1<<v)-1,h>>>=v,b-=v),b<15&&(h+=E[n++]<<b,b+=8,h+=E[n++]<<b,b+=8),g=w[h&_];i:for(;;){if(h>>>=v=g>>>24,b-=v,!(16&(v=g>>>16&255))){if(0==(64&v)){g=w[(65535&g)+(h&(1<<v)-1)];continue i}e.msg="invalid distance code",i.mode=30;break e}if(x=65535&g,b<(v&=15)&&(h+=E[n++]<<b,(b+=8)<v&&(h+=E[n++]<<b,b+=8)),f<(x+=h&(1<<v)-1)){e.msg="invalid distance too far back",i.mode=30;break e}if(h>>>=v,b-=v,(v=r-o)<x){if(d<(v=x-v)&&i.sane){e.msg="invalid distance too far back",i.mode=30;break e}if(S=u,(y=0)===c){if(y+=l-v,v<p){for(p-=v;Z[r++]=u[y++],--v;);y=r-x,S=Z}}else if(c<v){if(y+=l+c-v,(v-=c)<p){for(p-=v;Z[r++]=u[y++],--v;);if(y=0,c<p){for(p-=v=c;Z[r++]=u[y++],--v;);y=r-x,S=Z}}}else if(y+=c-v,v<p){for(p-=v;Z[r++]=u[y++],--v;);y=r-x,S=Z}for(;2<p;)Z[r++]=S[y++],Z[r++]=S[y++],Z[r++]=S[y++],p-=3;p&&(Z[r++]=S[y++],1<p&&(Z[r++]=S[y++]))}else{for(y=r-x;Z[r++]=Z[y++],Z[r++]=Z[y++],Z[r++]=Z[y++],2<(p-=3););p&&(Z[r++]=Z[y++],1<p&&(Z[r++]=Z[y++]))}break}}break}}while(n<a&&r<s);n-=p=b>>3,h&=(1<<(b-=p<<3))-1,e.next_in=n,e.next_out=r,e.avail_in=n<a?a-n+5:5-(n-a),e.avail_out=r<s?s-r+257:257-(r-s),i.hold=h,i.bits=b}},{}],8:[function(e,t,i){"use strict";var z=e("../utils/common"),R=e("./adler32"),N=e("./crc32"),O=e("./inffast"),C=e("./inftrees"),I=1,D=2,T=0,U=-2,F=1,n=852,a=592;function L(e){return(e>>>24&255)+(e>>>8&65280)+((65280&e)<<8)+((255&e)<<24)}function r(){this.mode=0,this.last=!1,this.wrap=0,this.havedict=!1,this.flags=0,this.dmax=0,this.check=0,this.total=0,this.head=null,this.wbits=0,this.wsize=0,this.whave=0,this.wnext=0,this.window=null,this.hold=0,this.bits=0,this.length=0,this.offset=0,this.extra=0,this.lencode=null,this.distcode=null,this.lenbits=0,this.distbits=0,this.ncode=0,this.nlen=0,this.ndist=0,this.have=0,this.next=null,this.lens=new z.Buf16(320),this.work=new z.Buf16(288),this.lendyn=null,this.distdyn=null,this.sane=0,this.back=0,this.was=0}function o(e){var t;return e&&e.state?(t=e.state,e.total_in=e.total_out=t.total=0,e.msg="",t.wrap&&(e.adler=1&t.wrap),t.mode=F,t.last=0,t.havedict=0,t.dmax=32768,t.head=null,t.hold=0,t.bits=0,t.lencode=t.lendyn=new z.Buf32(n),t.distcode=t.distdyn=new z.Buf32(a),t.sane=1,t.back=-1,T):U}function s(e){var t;return e&&e.state?((t=e.state).wsize=0,t.whave=0,t.wnext=0,o(e)):U}function f(e,t){var i,n;return e&&e.state?(n=e.state,t<0?(i=0,t=-t):(i=1+(t>>4),t<48&&(t&=15)),t&&(t<8||15<t)?U:(null!==n.window&&n.wbits!==t&&(n.window=null),n.wrap=i,n.wbits=t,s(e))):U}function l(e,t){var i,n;return e?(n=new r,(e.state=n).window=null,(i=f(e,t))!==T&&(e.state=null),i):U}var d,c,u=!0;function H(e){if(u){var t;for(d=new z.Buf32(512),c=new z.Buf32(32),t=0;t<144;)e.lens[t++]=8;for(;t<256;)e.lens[t++]=9;for(;t<280;)e.lens[t++]=7;for(;t<288;)e.lens[t++]=8;for(C(I,e.lens,0,288,d,0,e.work,{bits:9}),t=0;t<32;)e.lens[t++]=5;C(D,e.lens,0,32,c,0,e.work,{bits:5}),u=!1}e.lencode=d,e.lenbits=9,e.distcode=c,e.distbits=5}function j(e,t,i,n){var a,r=e.state;return null===r.window&&(r.wsize=1<<r.wbits,r.wnext=0,r.whave=0,r.window=new z.Buf8(r.wsize)),n>=r.wsize?(z.arraySet(r.window,t,i-r.wsize,r.wsize,0),r.wnext=0,r.whave=r.wsize):(n<(a=r.wsize-r.wnext)&&(a=n),z.arraySet(r.window,t,i-n,a,r.wnext),(n-=a)?(z.arraySet(r.window,t,i-n,n,0),r.wnext=n,r.whave=r.wsize):(r.wnext+=a,r.wnext===r.wsize&&(r.wnext=0),r.whave<r.wsize&&(r.whave+=a))),0}i.inflateReset=s,i.inflateReset2=f,i.inflateResetKeep=o,i.inflateInit=function(e){return l(e,15)},i.inflateInit2=l,i.inflate=function(e,t){var i,n,a,r,o,s,f,l,d,c,u,h,b,m,w,k,_,g,v,p,x,y,S,E,Z=0,B=new z.Buf8(4),A=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];if(!e||!e.state||!e.output||!e.input&&0!==e.avail_in)return U;12===(i=e.state).mode&&(i.mode=13),o=e.next_out,a=e.output,f=e.avail_out,r=e.next_in,n=e.input,s=e.avail_in,l=i.hold,d=i.bits,c=s,u=f,y=T;e:for(;;)switch(i.mode){case F:if(0===i.wrap){i.mode=13;break}for(;d<16;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}if(2&i.wrap&&35615===l){B[i.check=0]=255&l,B[1]=l>>>8&255,i.check=N(i.check,B,2,0),d=l=0,i.mode=2;break}if(i.flags=0,i.head&&(i.head.done=!1),!(1&i.wrap)||(((255&l)<<8)+(l>>8))%31){e.msg="incorrect header check",i.mode=30;break}if(8!=(15&l)){e.msg="unknown compression method",i.mode=30;break}if(d-=4,x=8+(15&(l>>>=4)),0===i.wbits)i.wbits=x;else if(x>i.wbits){e.msg="invalid window size",i.mode=30;break}i.dmax=1<<x,e.adler=i.check=1,i.mode=512&l?10:12,d=l=0;break;case 2:for(;d<16;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}if(i.flags=l,8!=(255&i.flags)){e.msg="unknown compression method",i.mode=30;break}if(57344&i.flags){e.msg="unknown header flags set",i.mode=30;break}i.head&&(i.head.text=l>>8&1),512&i.flags&&(B[0]=255&l,B[1]=l>>>8&255,i.check=N(i.check,B,2,0)),d=l=0,i.mode=3;case 3:for(;d<32;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}i.head&&(i.head.time=l),512&i.flags&&(B[0]=255&l,B[1]=l>>>8&255,B[2]=l>>>16&255,B[3]=l>>>24&255,i.check=N(i.check,B,4,0)),d=l=0,i.mode=4;case 4:for(;d<16;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}i.head&&(i.head.xflags=255&l,i.head.os=l>>8),512&i.flags&&(B[0]=255&l,B[1]=l>>>8&255,i.check=N(i.check,B,2,0)),d=l=0,i.mode=5;case 5:if(1024&i.flags){for(;d<16;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}i.length=l,i.head&&(i.head.extra_len=l),512&i.flags&&(B[0]=255&l,B[1]=l>>>8&255,i.check=N(i.check,B,2,0)),d=l=0}else i.head&&(i.head.extra=null);i.mode=6;case 6:if(1024&i.flags&&(s<(h=i.length)&&(h=s),h&&(i.head&&(x=i.head.extra_len-i.length,i.head.extra||(i.head.extra=new Array(i.head.extra_len)),z.arraySet(i.head.extra,n,r,h,x)),512&i.flags&&(i.check=N(i.check,n,h,r)),s-=h,r+=h,i.length-=h),i.length))break e;i.length=0,i.mode=7;case 7:if(2048&i.flags){if(0===s)break e;for(h=0;x=n[r+h++],i.head&&x&&i.length<65536&&(i.head.name+=String.fromCharCode(x)),x&&h<s;);if(512&i.flags&&(i.check=N(i.check,n,h,r)),s-=h,r+=h,x)break e}else i.head&&(i.head.name=null);i.length=0,i.mode=8;case 8:if(4096&i.flags){if(0===s)break e;for(h=0;x=n[r+h++],i.head&&x&&i.length<65536&&(i.head.comment+=String.fromCharCode(x)),x&&h<s;);if(512&i.flags&&(i.check=N(i.check,n,h,r)),s-=h,r+=h,x)break e}else i.head&&(i.head.comment=null);i.mode=9;case 9:if(512&i.flags){for(;d<16;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}if(l!==(65535&i.check)){e.msg="header crc mismatch",i.mode=30;break}d=l=0}i.head&&(i.head.hcrc=i.flags>>9&1,i.head.done=!0),e.adler=i.check=0,i.mode=12;break;case 10:for(;d<32;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}e.adler=i.check=L(l),d=l=0,i.mode=11;case 11:if(0===i.havedict)return e.next_out=o,e.avail_out=f,e.next_in=r,e.avail_in=s,i.hold=l,i.bits=d,2;e.adler=i.check=1,i.mode=12;case 12:if(5===t||6===t)break e;case 13:if(i.last){l>>>=7&d,d-=7&d,i.mode=27;break}for(;d<3;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}switch(i.last=1&l,d-=1,3&(l>>>=1)){case 0:i.mode=14;break;case 1:if(H(i),i.mode=20,6!==t)break;l>>>=2,d-=2;break e;case 2:i.mode=17;break;case 3:e.msg="invalid block type",i.mode=30}l>>>=2,d-=2;break;case 14:for(l>>>=7&d,d-=7&d;d<32;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}if((65535&l)!=(l>>>16^65535)){e.msg="invalid stored block lengths",i.mode=30;break}if(i.length=65535&l,d=l=0,i.mode=15,6===t)break e;case 15:i.mode=16;case 16:if(h=i.length){if(s<h&&(h=s),f<h&&(h=f),0===h)break e;z.arraySet(a,n,r,h,o),s-=h,r+=h,f-=h,o+=h,i.length-=h;break}i.mode=12;break;case 17:for(;d<14;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}if(i.nlen=257+(31&l),l>>>=5,d-=5,i.ndist=1+(31&l),l>>>=5,d-=5,i.ncode=4+(15&l),l>>>=4,d-=4,286<i.nlen||30<i.ndist){e.msg="too many length or distance symbols",i.mode=30;break}i.have=0,i.mode=18;case 18:for(;i.have<i.ncode;){for(;d<3;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}i.lens[A[i.have++]]=7&l,l>>>=3,d-=3}for(;i.have<19;)i.lens[A[i.have++]]=0;if(i.lencode=i.lendyn,i.lenbits=7,S={bits:i.lenbits},y=C(0,i.lens,0,19,i.lencode,0,i.work,S),i.lenbits=S.bits,y){e.msg="invalid code lengths set",i.mode=30;break}i.have=0,i.mode=19;case 19:for(;i.have<i.nlen+i.ndist;){for(;k=(Z=i.lencode[l&(1<<i.lenbits)-1])>>>16&255,_=65535&Z,!((w=Z>>>24)<=d);){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}if(_<16)l>>>=w,d-=w,i.lens[i.have++]=_;else{if(16===_){for(E=w+2;d<E;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}if(l>>>=w,d-=w,0===i.have){e.msg="invalid bit length repeat",i.mode=30;break}x=i.lens[i.have-1],h=3+(3&l),l>>>=2,d-=2}else if(17===_){for(E=w+3;d<E;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}d-=w,x=0,h=3+(7&(l>>>=w)),l>>>=3,d-=3}else{for(E=w+7;d<E;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}d-=w,x=0,h=11+(127&(l>>>=w)),l>>>=7,d-=7}if(i.have+h>i.nlen+i.ndist){e.msg="invalid bit length repeat",i.mode=30;break}for(;h--;)i.lens[i.have++]=x}}if(30===i.mode)break;if(0===i.lens[256]){e.msg="invalid code -- missing end-of-block",i.mode=30;break}if(i.lenbits=9,S={bits:i.lenbits},y=C(I,i.lens,0,i.nlen,i.lencode,0,i.work,S),i.lenbits=S.bits,y){e.msg="invalid literal/lengths set",i.mode=30;break}if(i.distbits=6,i.distcode=i.distdyn,S={bits:i.distbits},y=C(D,i.lens,i.nlen,i.ndist,i.distcode,0,i.work,S),i.distbits=S.bits,y){e.msg="invalid distances set",i.mode=30;break}if(i.mode=20,6===t)break e;case 20:i.mode=21;case 21:if(6<=s&&258<=f){e.next_out=o,e.avail_out=f,e.next_in=r,e.avail_in=s,i.hold=l,i.bits=d,O(e,u),o=e.next_out,a=e.output,f=e.avail_out,r=e.next_in,n=e.input,s=e.avail_in,l=i.hold,d=i.bits,12===i.mode&&(i.back=-1);break}for(i.back=0;k=(Z=i.lencode[l&(1<<i.lenbits)-1])>>>16&255,_=65535&Z,!((w=Z>>>24)<=d);){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}if(k&&0==(240&k)){for(g=w,v=k,p=_;k=(Z=i.lencode[p+((l&(1<<g+v)-1)>>g)])>>>16&255,_=65535&Z,!(g+(w=Z>>>24)<=d);){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}l>>>=g,d-=g,i.back+=g}if(l>>>=w,d-=w,i.back+=w,i.length=_,0===k){i.mode=26;break}if(32&k){i.back=-1,i.mode=12;break}if(64&k){e.msg="invalid literal/length code",i.mode=30;break}i.extra=15&k,i.mode=22;case 22:if(i.extra){for(E=i.extra;d<E;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}i.length+=l&(1<<i.extra)-1,l>>>=i.extra,d-=i.extra,i.back+=i.extra}i.was=i.length,i.mode=23;case 23:for(;k=(Z=i.distcode[l&(1<<i.distbits)-1])>>>16&255,_=65535&Z,!((w=Z>>>24)<=d);){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}if(0==(240&k)){for(g=w,v=k,p=_;k=(Z=i.distcode[p+((l&(1<<g+v)-1)>>g)])>>>16&255,_=65535&Z,!(g+(w=Z>>>24)<=d);){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}l>>>=g,d-=g,i.back+=g}if(l>>>=w,d-=w,i.back+=w,64&k){e.msg="invalid distance code",i.mode=30;break}i.offset=_,i.extra=15&k,i.mode=24;case 24:if(i.extra){for(E=i.extra;d<E;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}i.offset+=l&(1<<i.extra)-1,l>>>=i.extra,d-=i.extra,i.back+=i.extra}if(i.offset>i.dmax){e.msg="invalid distance too far back",i.mode=30;break}i.mode=25;case 25:if(0===f)break e;if(h=u-f,i.offset>h){if((h=i.offset-h)>i.whave&&i.sane){e.msg="invalid distance too far back",i.mode=30;break}h>i.wnext?(h-=i.wnext,b=i.wsize-h):b=i.wnext-h,h>i.length&&(h=i.length),m=i.window}else m=a,b=o-i.offset,h=i.length;for(f<h&&(h=f),f-=h,i.length-=h;a[o++]=m[b++],--h;);0===i.length&&(i.mode=21);break;case 26:if(0===f)break e;a[o++]=i.length,f--,i.mode=21;break;case 27:if(i.wrap){for(;d<32;){if(0===s)break e;s--,l|=n[r++]<<d,d+=8}if(u-=f,e.total_out+=u,i.total+=u,u&&(e.adler=i.check=i.flags?N(i.check,a,u,o-u):R(i.check,a,u,o-u)),u=f,(i.flags?l:L(l))!==i.check){e.msg="incorrect data check",i.mode=30;break}d=l=0}i.mode=28;case 28:if(i.wrap&&i.flags){for(;d<32;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}if(l!==(4294967295&i.total)){e.msg="incorrect length check",i.mode=30;break}d=l=0}i.mode=29;case 29:y=1;break e;case 30:y=-3;break e;case 31:return-4;case 32:default:return U}return e.next_out=o,e.avail_out=f,e.next_in=r,e.avail_in=s,i.hold=l,i.bits=d,(i.wsize||u!==e.avail_out&&i.mode<30&&(i.mode<27||4!==t))&&j(e,e.output,e.next_out,u-e.avail_out)?(i.mode=31,-4):(c-=e.avail_in,u-=e.avail_out,e.total_in+=c,e.total_out+=u,i.total+=u,i.wrap&&u&&(e.adler=i.check=i.flags?N(i.check,a,u,e.next_out-u):R(i.check,a,u,e.next_out-u)),e.data_type=i.bits+(i.last?64:0)+(12===i.mode?128:0)+(20===i.mode||15===i.mode?256:0),(0===c&&0===u||4===t)&&y===T&&(y=-5),y)},i.inflateEnd=function(e){if(!e||!e.state)return U;var t=e.state;return t.window&&(t.window=null),e.state=null,T},i.inflateGetHeader=function(e,t){var i;return e&&e.state?0==(2&(i=e.state).wrap)?U:((i.head=t).done=!1,T):U},i.inflateSetDictionary=function(e,t){var i,n=t.length;return e&&e.state?0!==(i=e.state).wrap&&11!==i.mode?U:11===i.mode&&R(1,t,n,0)!==i.check?-3:j(e,t,n,n)?(i.mode=31,-4):(i.havedict=1,T):U},i.inflateInfo="pako inflate (from Nodeca project)"},{"../utils/common":1,"./adler32":3,"./crc32":5,"./inffast":7,"./inftrees":9}],9:[function(e,t,i){"use strict";var I=e("../utils/common"),D=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258,0,0],T=[16,16,16,16,16,16,16,16,17,17,17,17,18,18,18,18,19,19,19,19,20,20,20,20,21,21,21,21,16,72,78],U=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577,0,0],F=[16,16,16,16,17,17,18,18,19,19,20,20,21,21,22,22,23,23,24,24,25,25,26,26,27,27,28,28,29,29,64,64];t.exports=function(e,t,i,n,a,r,o,s){var f,l,d,c,u,h,b,m,w,k=s.bits,_=0,g=0,v=0,p=0,x=0,y=0,S=0,E=0,Z=0,B=0,A=null,z=0,R=new I.Buf16(16),N=new I.Buf16(16),O=null,C=0;for(_=0;_<=15;_++)R[_]=0;for(g=0;g<n;g++)R[t[i+g]]++;for(x=k,p=15;1<=p&&0===R[p];p--);if(p<x&&(x=p),0===p)return a[r++]=20971520,a[r++]=20971520,s.bits=1,0;for(v=1;v<p&&0===R[v];v++);for(x<v&&(x=v),_=E=1;_<=15;_++)if(E<<=1,(E-=R[_])<0)return-1;if(0<E&&(0===e||1!==p))return-1;for(N[1]=0,_=1;_<15;_++)N[_+1]=N[_]+R[_];for(g=0;g<n;g++)0!==t[i+g]&&(o[N[t[i+g]]++]=g);if(0===e?(A=O=o,h=19):1===e?(A=D,z-=257,O=T,C-=257,h=256):(A=U,O=F,h=-1),_=v,u=r,S=g=B=0,d=-1,c=(Z=1<<(y=x))-1,1===e&&852<Z||2===e&&592<Z)return 1;for(;;){for(b=_-S,o[g]<h?(m=0,w=o[g]):o[g]>h?(m=O[C+o[g]],w=A[z+o[g]]):(m=96,w=0),f=1<<_-S,v=l=1<<y;a[u+(B>>S)+(l-=f)]=b<<24|m<<16|w|0,0!==l;);for(f=1<<_-1;B&f;)f>>=1;if(0!==f?(B&=f-1,B+=f):B=0,g++,0==--R[_]){if(_===p)break;_=t[i+o[g]]}if(x<_&&(B&c)!==d){for(0===S&&(S=x),u+=v,E=1<<(y=_-S);y+S<p&&!((E-=R[y+S])<=0);)y++,E<<=1;if(Z+=1<<y,1===e&&852<Z||2===e&&592<Z)return 1;a[d=B&c]=x<<24|y<<16|u-r|0}}return 0!==B&&(a[u+B]=_-S<<24|64<<16|0),s.bits=x,0}},{"../utils/common":1}],10:[function(e,t,i){"use strict";t.exports={2:"need dictionary",1:"stream end",0:"","-1":"file error","-2":"stream error","-3":"data error","-4":"insufficient memory","-5":"buffer error","-6":"incompatible version"}},{}],11:[function(e,t,i){"use strict";t.exports=function(){this.input=null,this.next_in=0,this.avail_in=0,this.total_in=0,this.output=null,this.next_out=0,this.avail_out=0,this.total_out=0,this.msg="",this.state=null,this.data_type=2,this.adler=0}},{}],"/lib/inflate.js":[function(e,t,i){"use strict";var c=e("./zlib/inflate"),u=e("./utils/common"),h=e("./utils/strings"),b=e("./zlib/constants"),n=e("./zlib/messages"),a=e("./zlib/zstream"),r=e("./zlib/gzheader"),m=Object.prototype.toString;function o(e){if(!(this instanceof o))return new o(e);this.options=u.assign({chunkSize:16384,windowBits:0,to:""},e||{});var t=this.options;t.raw&&0<=t.windowBits&&t.windowBits<16&&(t.windowBits=-t.windowBits,0===t.windowBits&&(t.windowBits=-15)),!(0<=t.windowBits&&t.windowBits<16)||e&&e.windowBits||(t.windowBits+=32),15<t.windowBits&&t.windowBits<48&&0==(15&t.windowBits)&&(t.windowBits|=15),this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new a,this.strm.avail_out=0;var i=c.inflateInit2(this.strm,t.windowBits);if(i!==b.Z_OK)throw new Error(n[i]);if(this.header=new r,c.inflateGetHeader(this.strm,this.header),t.dictionary&&("string"==typeof t.dictionary?t.dictionary=h.string2buf(t.dictionary):"[object ArrayBuffer]"===m.call(t.dictionary)&&(t.dictionary=new Uint8Array(t.dictionary)),t.raw&&(i=c.inflateSetDictionary(this.strm,t.dictionary))!==b.Z_OK))throw new Error(n[i])}function s(e,t){var i=new o(t);if(i.push(e,!0),i.err)throw i.msg||n[i.err];return i.result}o.prototype.push=function(e,t){var i,n,a,r,o,s=this.strm,f=this.options.chunkSize,l=this.options.dictionary,d=!1;if(this.ended)return!1;n=t===~~t?t:!0===t?b.Z_FINISH:b.Z_NO_FLUSH,"string"==typeof e?s.input=h.binstring2buf(e):"[object ArrayBuffer]"===m.call(e)?s.input=new Uint8Array(e):s.input=e,s.next_in=0,s.avail_in=s.input.length;do{if(0===s.avail_out&&(s.output=new u.Buf8(f),s.next_out=0,s.avail_out=f),(i=c.inflate(s,b.Z_NO_FLUSH))===b.Z_NEED_DICT&&l&&(i=c.inflateSetDictionary(this.strm,l)),i===b.Z_BUF_ERROR&&!0===d&&(i=b.Z_OK,d=!1),i!==b.Z_STREAM_END&&i!==b.Z_OK)return this.onEnd(i),!(this.ended=!0);s.next_out&&(0!==s.avail_out&&i!==b.Z_STREAM_END&&(0!==s.avail_in||n!==b.Z_FINISH&&n!==b.Z_SYNC_FLUSH)||("string"===this.options.to?(a=h.utf8border(s.output,s.next_out),r=s.next_out-a,o=h.buf2string(s.output,a),s.next_out=r,s.avail_out=f-r,r&&u.arraySet(s.output,s.output,a,r,0),this.onData(o)):this.onData(u.shrinkBuf(s.output,s.next_out)))),0===s.avail_in&&0===s.avail_out&&(d=!0)}while((0<s.avail_in||0===s.avail_out)&&i!==b.Z_STREAM_END);return i===b.Z_STREAM_END&&(n=b.Z_FINISH),n===b.Z_FINISH?(i=c.inflateEnd(this.strm),this.onEnd(i),this.ended=!0,i===b.Z_OK):n!==b.Z_SYNC_FLUSH||(this.onEnd(b.Z_OK),!(s.avail_out=0))},o.prototype.onData=function(e){this.chunks.push(e)},o.prototype.onEnd=function(e){e===b.Z_OK&&("string"===this.options.to?this.result=this.chunks.join(""):this.result=u.flattenChunks(this.chunks)),this.chunks=[],this.err=e,this.msg=this.strm.msg},i.Inflate=o,i.inflate=s,i.inflateRaw=function(e,t){return(t=t||{}).raw=!0,s(e,t)},i.ungzip=s},{"./utils/common":1,"./utils/strings":2,"./zlib/constants":4,"./zlib/gzheader":6,"./zlib/inflate":8,"./zlib/messages":10,"./zlib/zstream":11}]},{},[])("/lib/inflate.js")});

return module.exports.ungzip;})();
  const TITLE='كشف الحساب الجاري',HEAD=['تاريخ الحركة','الرقم','نوع الحركة','البيان والتفاصيل','مدين','دائن','الرصيد بعد الحركة','طبيعة الرصيد'];
  const widths=[.137,.057,.128,.232,.104,.095,.130,.117];
  const P={ink:'#132f27',muted:'#4e655d',line:'#dce5e1',deep:'#0a3b2e',em:'#0e7052',paper:'#ffffff',tint:'#f2f7f5',soft:'#f8faf9',table:'#174d3d',accent:'#1d9c72'};
  const labels=['الرصيد الختامي','إجمالي المدين','إجمالي الدائن','الرصيد الافتتاحي للفترة','إجمالي المبالغ المستلمة','إجمالي التوريدات'];
  const numeric=i=>[0,1,4,5,6].includes(i);
  const num=v=>String(v).replace(/\B(?=(\d{3})+\.)/g,',');
  const dates=/(\d{4}-\d{2}-\d{2})/g;
  const issue=()=>{
    const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
    return {day:p.year+'-'+p.month+'-'+p.day,time:p.hour+':'+p.minute};
  };
  const meta=d=>[['صاحب الحساب',d.name],['الفترة',d.period],['تاريخ ووقت إصدار هذه النسخة',d.stamp.day+' · '+d.stamp.time]];
  function preview(d,q){
    const b=v=>'<bdi dir="ltr">'+q(v)+'</bdi>';
    const card=(item,i)=>'<article class="ms-card'+(i===0?' ms-hero':i<3?' ms-main':'')+'"><div>'+labels[i]+'</div><strong>'+b(num(item[0]))+' <small>'+b(d.currency)+'</small></strong>'+(item[1]?'<span>'+q(item[1])+'</span>':'')+'</article>';
    return '<section dir="rtl" lang="ar" class="mizan-statement"><header class="ms-mast"><div><svg viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" rx="110" fill="#165a48"/><path d="M256 96v290M116 140h280M116 140 66 248M116 140l50 108m230-108-50 108m50-108 50 108M176 416h160" stroke="white" stroke-width="22" stroke-linecap="round" fill="none"/><circle cx="256" cy="96" r="26" fill="#a9e7cf"/><path d="M46 248Q116 306 186 248ZM326 248Q396 306 466 248Z" fill="#a9e7cf"/><rect x="216" y="386" width="80" height="22" rx="11" fill="white"/></svg><strong>ميزان <i></i> <bdi dir="ltr">MIZAN</bdi></strong></div><aside>تقرير الحساب الجاري<br><b>'+b(d.currency)+'</b></aside></header><h1>'+TITLE+'</h1><dl class="ms-meta">'+meta(d).map(([k,v],i)=>'<div><dt>'+k+'</dt><dd>'+(i===2?b(v):i===1?String(v).split(dates).map((t,j)=>j%2?b(t):q(t)).join(''):q(v))+'</dd>'+(i===2?'<dt>بتوقيت الرياض</dt>':'')+'</div>').join('')+'</dl><h2>ملخص الحساب المالي</h2><div class="ms-cards">'+d.totals.map(card).join('')+'</div><h2>الحركات خلال الفترة <small>العملة: '+b(d.currency)+'</small></h2><div class="ms-table" tabindex="0" role="region" aria-label="جدول الحركات خلال الفترة"><table><colgroup>'+widths.map(w=>'<col style="width:'+w*100+'%">').join('')+'</colgroup><thead><tr>'+HEAD.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+d.rows.map(row=>'<tr>'+row.map((v,i)=>'<td data-label="'+HEAD[i]+'">'+(numeric(i)?b(num(v)):q(v))+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+(d.rows.length?'':'<p class="ms-empty">لا توجد حركات خلال الفترة.</p>')+'</div><footer><strong>ميزان | '+b('MIZAN')+'</strong>'+b(d.stamp.day)+'</footer></section>';
  }
  const assetParts=6;
  let loading;
  function preload(){
    if(!loading)loading=(async()=>{
      const parts=await Promise.all(Array.from({length:assetParts},async(_,i)=>{
        const r=await fetch('statement-assets-'+i+'.bin');
        if(!r.ok)throw new Error('Statement assets unavailable');
        return new Uint8Array(await r.arrayBuffer());
      }));
      const packed=new Uint8Array(parts.reduce((n,b)=>n+b.length,0));
      let off=0;for(const part of parts){packed.set(part,off);off+=part.length;}
      const raw=inflateStatementAssets(packed),sizes=new DataView(raw.buffer,raw.byteOffset,raw.byteLength);
      if(raw.length<20)throw new Error('Invalid statement assets');
      let pos=20;const content=Array.from({length:5},(_,i)=>{const n=sizes.getUint32(i*4,true);if(pos+n>raw.length)throw new Error('Invalid statement assets');const b=raw.subarray(pos,pos+n);pos+=n;return b;});
      if(pos!==raw.length)throw new Error('Invalid statement assets');
      // The only script here is the bundled, same-origin app dependency.
      const url=URL.createObjectURL(new Blob([content[0]],{type:'application/javascript'}));
      try{
        await new Promise((ok,fail)=>{const s=document.createElement('script');s.src=url;s.onload=()=>{s.remove();ok();};s.onerror=()=>{s.remove();fail(new Error('Statement renderer unavailable'));};document.head.append(s);});
      }finally{URL.revokeObjectURL(url);}
      const [ar,ab,lr,lb]=content.slice(1),lib=window.MizanStatementVendor;
      if(!lib)throw new Error('Statement renderer unavailable');return {...lib,fonts:{ar,ab,lr,lb}};
    })().catch(e=>{loading=null;throw e;});
    return loading;
  }
  async function pdf(data){
    const v=await preload(),d={...data,stamp:issue()};
    const doc=new v.PDF({size:'A4',margin:0,bufferPages:true,lang:'ar',info:{Title:TITLE+' | MIZAN',Creator:'MIZAN'}});
    const result=new Promise((resolve,reject)=>{const chunks=[];doc.on('data',chunk=>chunks.push(chunk));doc.on('end',()=>resolve(new Blob(chunks,{type:'application/pdf'})));doc.on('error',reject);});
    const fonts={};
    for(const [id,fontBytes] of Object.entries(v.fonts)){
      doc.registerFont(id,fontBytes);doc.font(id);fonts[id]=doc._font;
    }
    const bidi=v.bidi,W=doc.page.width,H=doc.page.height,M=42,C=W-M*2,R=W-M,BOTTOM=H-60;
    const features=[]; // Fit and draw the same single shaping run (no word splitting in PDFKit).
    const graphemes=typeof Intl.Segmenter==='function'?new Intl.Segmenter('ar',{granularity:'grapheme'}):null;
    const characters=s=>graphemes?Array.from(graphemes.segment(s),x=>x.segment):Array.from(s);
    const ranges=new Map();
    function runs(s,size,bold,dir){
      const key=[s,size,+bold,dir].join('\0');if(ranges.has(key))return ranges.get(key);
      if(dir==='rtl')s=s.replace(dates,'\u2066$1\u2069');
      const l=bidi.getEmbeddingLevels(s,dir),order=bidi.getReorderedIndices(s,l);
      const mirror=bidi.getMirroredCharactersMap(s,l),parts=[];
      let buf='',font='',previous=-20,rtl=false,missing='',offset=0,total=0;
      const flush=()=>{if(buf){doc.font(font).fontSize(size);const w=doc.widthOfString(buf,{features});parts.push([buf,font,w,missing]);total+=w;buf='';missing='';}};
      const orderMap=new Map(order.map((x,i)=>[x,i]));
      const glyphs=[];
      for(const c of Array.from(s)){
        const i=offset;offset+=c.length;
        if(/^[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]$/.test(c))continue;
        glyphs.push({i,c,visual:orderMap.get(i)});
      }
      glyphs.sort((a,b)=>a.visual-b.visual);
      for(const {i,c} of glyphs){
        const rev=!!(l.levels[i]&1),chr=mirror.get(i)||c, ar=bold?'ab':'ar',la=bold?'lb':'lr';
        const prefer=rev||/[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff]/.test(chr)?ar:la;
        const alt=prefer===ar?la:ar,cp=chr.codePointAt(0);
        const f=fonts[prefer].font.hasGlyphForCodePoint(cp)?prefer:fonts[alt].font.hasGlyphForCodePoint(cp)?alt:la;
        const absent=!fonts[f].font.hasGlyphForCodePoint(cp)&&!/^[\u200c\u200d\ufe0e\ufe0f]$/.test(chr);
        if(absent||missing||font!==f||rtl!==rev||Math.abs(i-previous)>2||(rev?i>=previous:i<=previous))flush();
        font=f;rtl=rev;previous=i;
        const put=absent?'□':chr;
        buf=rev?put+buf:buf+put;
        if(absent){missing=chr;flush();}
      }
      flush();const value={parts,total};
      if(ranges.size>4500)ranges.clear();ranges.set(key,value);return value;
    }
    function text(s,x,y,w,{size=10,bold=false,dir='rtl',align='right',color=P.ink}={}){
      const {parts,total}=runs(String(s),size,bold,dir);
      let at=x+(align==='right'?w-total:align==='center'?(w-total)/2:0);
      for(const [str,font,wide,missing] of parts){
        if(missing)doc.markContent('Span',{actual:missing});
        doc.font(font).fontSize(size).fillColor(color).text(str,at,y,{baseline:'alphabetic',lineBreak:false,features});
        if(missing)doc.endMarkedContent();
        at+=wide;
      }
    }
    function wrap(s,w,opt){
      const out=[],{size=10,bold=false,dir='rtl'}=opt;
      const fit=t=>runs(t,size,bold,dir).total<=w+.05;
      for(const paragraph of String(s).replace(/\r\n?/g,'\n').split('\n')){
        let line='';const start=out.length;
        for(const token of paragraph.match(/[^\s]+|[\t ]+/gu)||[]){
          const word=token.replace(/\t/g,' ');
          if(fit(line+word)){line+=word;continue;}
          if(line.trim()){out.push(line.trimEnd());line='';}
          if(!word.trim())continue;
          if(fit(word)){line=word;continue;}
          for(const unit of characters(word)){
            if(line&&!fit(line+unit)){out.push(line);line='';}
            line+=unit;
          }
        }
        if(line.trim()||out.length===start)out.push(line.trimEnd());
      }
      return out;
    }
    function fitted(s,x,y,w,opt){
      const o={...opt};while(o.size>5.5&&runs(String(s),o.size,!!o.bold,o.dir||'rtl').total>w)o.size-=.5;
      text(s,x,y,w,o);
    }
    function box(x,y,w,h,fill,stroke,r=8){
      doc.roundedRect(x,y,w,h,r);if(stroke)doc.lineWidth(.65).fillAndStroke(fill,stroke);else doc.fill(fill);
    }
    function line(x,y,x2,c=P.line){doc.moveTo(x,y).lineTo(x2,y).lineWidth(.7).stroke(c);}
    function icon(x,y,s){
      doc.save().translate(x,y).scale(s/512);box(0,0,512,512,'#165a48',null,110);
      doc.strokeColor(P.paper).lineWidth(22).lineCap('round');
      for(const p of [[256,96,256,386],[116,140,396,140],[116,140,66,248],[116,140,166,248],[396,140,346,248],[396,140,446,248],[176,416,336,416]]) doc.moveTo(p[0],p[1]).lineTo(p[2],p[3]).stroke();
      doc.circle(256,96,26).fill('#a9e7cf');doc.path('M46 248 Q116 306 186 248 Z M326 248 Q396 306 466 248 Z').fill('#a9e7cf');
      box(216,386,80,22,P.paper,null,11);doc.restore();
    }
    function mast(y,compact=false){
      const ht=compact?54:69;box(M,y+4,C,ht,P.accent,null,11);box(M,y,C,ht,P.deep,null,11);
      icon(R-58,y+(compact?9:12),compact?36:43);
      text('ميزان',R-126,y+(compact?33:42),62,{size:compact?16:20,bold:true,color:P.paper});
      doc.moveTo(R-136,y+20).lineTo(R-136,y+ht-19).lineWidth(.7).stroke('#74aa96');
      text('MIZAN',R-222,y+(compact?33:42),77,{size:compact?16:20,bold:true,dir:'ltr',color:P.paper});
      text('تقرير الحساب الجاري',M+17,y+(compact?23:30),120,{size:10,color:'#cef0df',align:'left'});
      text(d.currency,M+17,y+(compact?39:48),120,{size:11,bold:true,color:P.paper,dir:'ltr',align:'left'});
      return y+ht+4;
    }
    function heading(s,y){text(s,M,y,C,{size:16,bold:true});text('العملة: '+d.currency,M,y,C,{size:9,color:P.muted,align:'left'});}
    let y=mast(36)+42;
    text(TITLE,M,y,C,{size:28,bold:true});y+=17;
    const metaWidths=[.29,.395,.315],values=meta(d),metaLayouts=[];
    let px=R;
    for(let i=0;i<3;i++){
      const w=C*metaWidths[i],left=px-w,x=left+9,inner=w-(i===0?9:18),opt={size:i===2?11:12,bold:true,dir:i===2?'ltr':'rtl'};
      const ls=wrap(values[i][1],inner,opt);metaLayouts.push({x,inner,left,ls,opt});px=left;
    }
    const mh=Math.max(60,Math.max(...metaLayouts.map(m=>m.ls.length))*17+36);
    line(M,y,R);line(M,y+mh,R);
    for(let i=0;i<3;i++){
      const {x,inner,left,ls,opt}=metaLayouts[i];
      if(i<2)doc.moveTo(left,y+9).lineTo(left,y+mh-9).lineWidth(.7).stroke(P.line);
      fitted(values[i][0],x,y+16,inner,{size:9,color:P.muted});
      ls.forEach((s,j)=>text(s,x,y+36+j*17,inner,opt));
      if(i===2)text('بتوقيت الرياض',x,y+52,inner,{size:8,color:P.muted});
    }
    y+=mh+29;heading('ملخص الحساب المالي',y);y+=14;
    const cardW=[.365,.3175,.3175].map(f=>(C-16)*f);
    for(let i=0;i<6;i++){
      const col=i%3,w=cardW[col],x=R-cardW.slice(0,col+1).reduce((a,b)=>a+b,0)-8*col;
      const cy=y+(i>=3?94:0),h=i<3?86:64,colr=i===0?P.paper:P.ink,sub=i===0?'#e3f8ef':P.muted;
      box(x,cy,w,h,i===0?P.em:i<3?P.tint:P.soft,i===0?null:P.line);
      fitted(labels[i],x+11,cy+(i<3?22:18),w-22,{size:10,color:sub});
      fitted(num(d.totals[i][0])+' '+d.currency,x+11,cy+(i<3?55:40),w-22,{size:i===0?25:i<3?19:16,bold:true,dir:'ltr',color:colr});
      if(d.totals[i][1])text(d.totals[i][1],x+11,cy+(i<3?73:55),w-22,{size:9,bold:i===0,color:sub});
    }
    y+=187;
    const col=[];px=R;
    for(const w of widths){px-=C*w;col.push([px,C*w]);}
    function header(){
      heading('الحركات خلال الفترة',y);y+=12;
      box(M,y,C,36,P.table,null,6);
      for(let i=0;i<HEAD.length;i++){
        const [x,w]=col[i],opt={size:9,bold:true,color:P.paper,align:'center'};
        if(i===4||i===5)doc.rect(x,y,w,36).fill(i===4?'#246451':'#28584c');
        const ls=wrap(HEAD[i],w-6,opt);
        ls.forEach((s,j)=>text(s,x+3,y+21-(ls.length-1)*5.5+j*11,w-6,opt));
      }
      y+=36;
    }
    function next(){
      doc.addPage();y=mast(36,true)+22;
      fitted(d.name,M,y,C,{size:11,bold:true});y+=25;header();
    }
    if(y+87>BOTTOM)next();else header();
    if(!d.rows.length){text('لا توجد حركات خلال الفترة.',M,y+24,C,{size:10,color:P.muted,align:'center'});}
    for(let r=0;r<d.rows.length;r++){
      const row=d.rows[r],opts=row.map((_,i)=>({size:i===3?10:9.4,bold:i===4||i===6,dir:numeric(i)?'ltr':'rtl',align:i===2||i===3?'right':'center',color:i===5?'#617870':i===7?'#265e4b':P.ink}));
      const ls=row.map((s,i)=>numeric(i)?[num(s)]:wrap(s,col[i][1]-9,opts[i]));
      const n=Math.max(...ls.map(c=>c.length)),lh=14,pad=8,full=n*lh+2*pad;
      if(y+full>BOTTOM&&full<560)next();
      let j=0;
      while(j<n){
        let count=Math.min(n-j,Math.floor((BOTTOM-y-2*pad)/lh));
        if(count<1){next();continue;}
        const height=count*lh+2*pad;
        doc.rect(M,y,C,height).fill(r%2?'#f5f8f6':P.paper);
        doc.rect(col[4][0],y,col[4][1],height).fill(r%2?'#e8f2ec':'#edf6f1');
        for(let i=0;i<col.length;i++){
          const [x,w]=col[i],slice=ls[i].slice(j,j+count),center=n===count?(count-slice.length)*lh/2:0;
          slice.forEach((s,k)=>(numeric(i)?fitted:text)(s,x+4.5,y+pad+10+center+k*lh,w-9,opts[i]));
        }
        y+=height;line(M,y,R);j+=count;if(j<n)next();
      }
    }
    const pages=doc.bufferedPageRange();
    for(let i=0;i<pages.count;i++){
      doc.switchToPage(pages.start+i);
      line(M,H-47,R);
      text('ميزان | MIZAN',M,H-28,C,{size:9,bold:true,color:'#174437'});
      text('صفحة '+(i+1)+' من '+pages.count,M,H-28,C,{size:9,color:'#526961',align:'center'});
      text(d.stamp.day,M,H-28,C,{size:9,dir:'ltr',color:'#526961',align:'left'});
    }
    // Fontkit draws Arabic runs visually. Reverse the logical lam-alef
    // ligature code points in ToUnicode so PDF viewers can restore them once.
    for(const f of [fonts.ar,fonts.ab])f.unicode=f.unicode.map(c=>c?.length===2&&c[0]===0x644&&[0x622,0x623,0x625,0x627,0x649].includes(c[1])?c.slice().reverse():c);
    doc.end();return result;
  }
  return {preview,pdf,preload,issue};
})();
