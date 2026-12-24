import{createRequire}from'node:module';const require=createRequire(import.meta.url);
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x)(function(x) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __commonJS = (cb, mod) => function __require2() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/ws/lib/constants.js
var require_constants = __commonJS({
  "node_modules/ws/lib/constants.js"(exports, module) {
    "use strict";
    var BINARY_TYPES = ["nodebuffer", "arraybuffer", "fragments"];
    var hasBlob = typeof Blob !== "undefined";
    if (hasBlob) BINARY_TYPES.push("blob");
    module.exports = {
      BINARY_TYPES,
      CLOSE_TIMEOUT: 3e4,
      EMPTY_BUFFER: Buffer.alloc(0),
      GUID: "258EAFA5-E914-47DA-95CA-C5AB0DC85B11",
      hasBlob,
      kForOnEventAttribute: /* @__PURE__ */ Symbol("kIsForOnEventAttribute"),
      kListener: /* @__PURE__ */ Symbol("kListener"),
      kStatusCode: /* @__PURE__ */ Symbol("status-code"),
      kWebSocket: /* @__PURE__ */ Symbol("websocket"),
      NOOP: () => {
      }
    };
  }
});

// node_modules/ws/lib/buffer-util.js
var require_buffer_util = __commonJS({
  "node_modules/ws/lib/buffer-util.js"(exports, module) {
    "use strict";
    var { websocketMask, websocketUnmask } = __require("http");
    var {
      types: { isAnyArrayBuffer }
    } = __require("util");
    var { EMPTY_BUFFER } = require_constants();
    var FastBuffer = Buffer[Symbol.species];
    function concat(list2, totalLength) {
      if (list2.length === 0) return EMPTY_BUFFER;
      if (list2.length === 1) return list2[0];
      const target = Buffer.allocUnsafe(totalLength);
      let offset = 0;
      for (let i = 0; i < list2.length; i++) {
        const buf = list2[i];
        target.set(buf, offset);
        offset += buf.length;
      }
      if (offset < totalLength) {
        return new FastBuffer(target.buffer, target.byteOffset, offset);
      }
      return target;
    }
    function concatSlow(list2, totalLength) {
      if (list2.length === 0) return EMPTY_BUFFER;
      if (list2.length === 1) {
        const buf = list2[0];
        if (buf.length === buf.buffer.byteLength) return buf;
        const target2 = Buffer.allocUnsafeSlow(buf.length);
        target2.set(buf);
        return target2;
      }
      const target = Buffer.allocUnsafeSlow(totalLength);
      let offset = 0;
      for (let i = 0; i < list2.length; i++) {
        const buf = list2[i];
        target.set(buf, offset);
        offset += buf.length;
      }
      if (offset < totalLength) {
        return new FastBuffer(target.buffer, target.byteOffset, offset);
      }
      return target;
    }
    function _mask(source, mask, output, offset, length) {
      for (let i = 0; i < length; i++) {
        output[offset + i] = source[i] ^ mask[i & 3];
      }
    }
    function _unmask(buffer, mask) {
      for (let i = 0; i < buffer.length; i++) {
        buffer[i] ^= mask[i & 3];
      }
    }
    function toArrayBuffer(buf) {
      if (buf.length === buf.buffer.byteLength) {
        return buf.buffer;
      }
      return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
    }
    function toBuffer(data) {
      toBuffer.readOnly = true;
      if (Buffer.isBuffer(data)) return data;
      let buf;
      if (isAnyArrayBuffer(data)) {
        buf = new FastBuffer(data);
      } else if (ArrayBuffer.isView(data)) {
        buf = new FastBuffer(data.buffer, data.byteOffset, data.byteLength);
      } else {
        buf = Buffer.from(data);
        toBuffer.readOnly = false;
      }
      return buf;
    }
    module.exports = {
      concat,
      concatSlow,
      mask: _mask,
      toArrayBuffer,
      toBuffer,
      unmask: _unmask
    };
    if (websocketMask) {
      module.exports.mask = function(source, mask, output, offset, length) {
        if (length < 24) _mask(source, mask, output, offset, length);
        else websocketMask(source, mask, output, offset, length);
      };
      module.exports.unmask = function(buffer, mask) {
        if (buffer.length < 24) _unmask(buffer, mask);
        else websocketUnmask(buffer, mask);
      };
    } else if (!process.env.WS_NO_BUFFER_UTIL) {
      try {
        const bufferUtil = __require("bufferutil");
        module.exports.mask = function(source, mask, output, offset, length) {
          if (length < 48) _mask(source, mask, output, offset, length);
          else bufferUtil.mask(source, mask, output, offset, length);
        };
        module.exports.unmask = function(buffer, mask) {
          if (buffer.length < 32) _unmask(buffer, mask);
          else bufferUtil.unmask(buffer, mask);
        };
      } catch (e) {
      }
    }
  }
});

// node_modules/ws/lib/limiter.js
var require_limiter = __commonJS({
  "node_modules/ws/lib/limiter.js"(exports, module) {
    "use strict";
    var kDone = /* @__PURE__ */ Symbol("kDone");
    var kRun = /* @__PURE__ */ Symbol("kRun");
    var Limiter = class {
      /**
       * Creates a new `Limiter`.
       *
       * @param {Number} [concurrency=Infinity] The maximum number of jobs allowed
       *     to run concurrently
       */
      constructor(concurrency) {
        this[kDone] = () => {
          this.pending--;
          this[kRun]();
        };
        this.concurrency = concurrency || Infinity;
        this.jobs = [];
        this.pending = 0;
      }
      /**
       * Adds a job to the queue.
       *
       * @param {Function} job The job to run
       * @public
       */
      add(job) {
        this.jobs.push(job);
        this[kRun]();
      }
      /**
       * Removes a job from the queue and runs it if possible.
       *
       * @private
       */
      [kRun]() {
        if (this.pending === this.concurrency) return;
        if (this.jobs.length) {
          const job = this.jobs.shift();
          this.pending++;
          job(this[kDone]);
        }
      }
    };
    module.exports = Limiter;
  }
});

// node_modules/ws/lib/permessage-deflate.js
var require_permessage_deflate = __commonJS({
  "node_modules/ws/lib/permessage-deflate.js"(exports, module) {
    "use strict";
    var zlib = __require("zlib");
    var bufferUtil = require_buffer_util();
    var Limiter = require_limiter();
    var { kStatusCode, NOOP } = require_constants();
    var FastBuffer = Buffer[Symbol.species];
    var TRAILER = Buffer.from([0, 0, 255, 255]);
    var kPerMessageDeflate = /* @__PURE__ */ Symbol("permessage-deflate");
    var kTotalLength = /* @__PURE__ */ Symbol("total-length");
    var kCallback = /* @__PURE__ */ Symbol("callback");
    var kBuffers = /* @__PURE__ */ Symbol("buffers");
    var windowBitsRegex = /^(?:[89]|1[0-5])$/;
    var zlibLimiter;
    var PerMessageDeflate2 = class {
      /**
       * Creates a PerMessageDeflate instance.
       *
       * @param {Object} [options] Configuration options
       * @param {(Boolean|Number)} [options.clientMaxWindowBits] Advertise support
       *     for, or request, a custom client window size
       * @param {Boolean} [options.clientNoContextTakeover=false] Advertise/
       *     acknowledge disabling of client context takeover
       * @param {Number} [options.concurrencyLimit=10] The number of concurrent
       *     calls to zlib
       * @param {Boolean} [options.isServer=false] Create the instance in either
       *     server or client mode
       * @param {Number} [options.maxPayload=0] The maximum allowed message length
       * @param {(Boolean|Number)} [options.serverMaxWindowBits] Request/confirm the
       *     use of a custom server window size
       * @param {Boolean} [options.serverNoContextTakeover=false] Request/accept
       *     disabling of server context takeover
       * @param {Number} [options.threshold=1024] Size (in bytes) below which
       *     messages should not be compressed if context takeover is disabled
       * @param {Object} [options.zlibDeflateOptions] Options to pass to zlib on
       *     deflate
       * @param {Object} [options.zlibInflateOptions] Options to pass to zlib on
       *     inflate
       */
      constructor(options) {
        this._options = options || {};
        this._threshold = this._options.threshold !== void 0 ? this._options.threshold : 1024;
        this._maxPayload = this._options.maxPayload | 0;
        this._isServer = !!this._options.isServer;
        this._deflate = null;
        this._inflate = null;
        this.params = null;
        if (!zlibLimiter) {
          const concurrency = this._options.concurrencyLimit !== void 0 ? this._options.concurrencyLimit : 10;
          zlibLimiter = new Limiter(concurrency);
        }
      }
      /**
       * @type {String}
       */
      static get extensionName() {
        return "permessage-deflate";
      }
      /**
       * Create an extension negotiation offer.
       *
       * @return {Object} Extension parameters
       * @public
       */
      offer() {
        const params = {};
        if (this._options.serverNoContextTakeover) {
          params.server_no_context_takeover = true;
        }
        if (this._options.clientNoContextTakeover) {
          params.client_no_context_takeover = true;
        }
        if (this._options.serverMaxWindowBits) {
          params.server_max_window_bits = this._options.serverMaxWindowBits;
        }
        if (this._options.clientMaxWindowBits) {
          params.client_max_window_bits = this._options.clientMaxWindowBits;
        } else if (this._options.clientMaxWindowBits == null) {
          params.client_max_window_bits = true;
        }
        return params;
      }
      /**
       * Accept an extension negotiation offer/response.
       *
       * @param {Array} configurations The extension negotiation offers/response
       * @return {Object} Accepted configuration
       * @public
       */
      accept(configurations) {
        configurations = this.normalizeParams(configurations);
        this.params = this._isServer ? this.acceptAsServer(configurations) : this.acceptAsClient(configurations);
        return this.params;
      }
      /**
       * Releases all resources used by the extension.
       *
       * @public
       */
      cleanup() {
        if (this._inflate) {
          this._inflate.close();
          this._inflate = null;
        }
        if (this._deflate) {
          const callback = this._deflate[kCallback];
          this._deflate.close();
          this._deflate = null;
          if (callback) {
            callback(
              new Error(
                "The deflate stream was closed while data was being processed"
              )
            );
          }
        }
      }
      /**
       *  Accept an extension negotiation offer.
       *
       * @param {Array} offers The extension negotiation offers
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsServer(offers) {
        const opts = this._options;
        const accepted = offers.find((params) => {
          if (opts.serverNoContextTakeover === false && params.server_no_context_takeover || params.server_max_window_bits && (opts.serverMaxWindowBits === false || typeof opts.serverMaxWindowBits === "number" && opts.serverMaxWindowBits > params.server_max_window_bits) || typeof opts.clientMaxWindowBits === "number" && (typeof params.client_max_window_bits === "number" ? opts.clientMaxWindowBits > params.client_max_window_bits : !params.client_max_window_bits)) {
            return false;
          }
          return true;
        });
        if (!accepted) {
          throw new Error("None of the extension offers can be accepted");
        }
        if (opts.serverNoContextTakeover) {
          accepted.server_no_context_takeover = true;
        }
        if (opts.clientNoContextTakeover) {
          accepted.client_no_context_takeover = true;
        }
        if (typeof opts.serverMaxWindowBits === "number") {
          accepted.server_max_window_bits = opts.serverMaxWindowBits;
        }
        if (typeof opts.clientMaxWindowBits === "number") {
          accepted.client_max_window_bits = opts.clientMaxWindowBits;
        } else if (accepted.client_max_window_bits === true || opts.clientMaxWindowBits === false) {
          delete accepted.client_max_window_bits;
        }
        return accepted;
      }
      /**
       * Accept the extension negotiation response.
       *
       * @param {Array} response The extension negotiation response
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsClient(response) {
        if (response.length > 1) {
          throw new Error("Multiple extension negotiation responses");
        }
        const params = response[0];
        if (!params.client_no_context_takeover) {
          if (this._options.clientNoContextTakeover) {
            params.client_no_context_takeover = true;
          }
        } else if (this._options.clientNoContextTakeover === false) {
          throw new Error('Unexpected parameter "client_no_context_takeover"');
        }
        if (this._options.serverNoContextTakeover && !params.server_no_context_takeover) {
          throw new Error('Missing parameter "server_no_context_takeover"');
        }
        if (!params.client_max_window_bits) {
          if (typeof this._options.clientMaxWindowBits === "number") {
            params.client_max_window_bits = this._options.clientMaxWindowBits;
          }
        } else if (this._options.clientMaxWindowBits === false || typeof this._options.clientMaxWindowBits === "number" && params.client_max_window_bits > this._options.clientMaxWindowBits) {
          throw new Error(
            'Unexpected or invalid parameter "client_max_window_bits"'
          );
        }
        if (typeof this._options.serverMaxWindowBits === "number" && (!params.server_max_window_bits || params.server_max_window_bits > this._options.serverMaxWindowBits)) {
          throw new Error('Missing or invalid parameter "server_max_window_bits"');
        }
        return params;
      }
      /**
       * Normalize parameters.
       *
       * @param {Array} configurations The extension negotiation offers/response
       * @return {Array} The offers/response with normalized parameters
       * @private
       */
      normalizeParams(configurations) {
        configurations.forEach((params) => {
          Object.keys(params).forEach((key) => {
            let value = params[key];
            if (value.length > 1) {
              throw new Error(`Parameter "${key}" must have only a single value`);
            }
            value = value[0];
            if (key === "client_max_window_bits") {
              if (value !== true) {
                if (!windowBitsRegex.test(value)) {
                  throw new TypeError(
                    `Invalid value for parameter "${key}": ${value}`
                  );
                }
                value = +value;
              } else if (!this._isServer) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
            } else if (key === "server_max_window_bits") {
              if (!windowBitsRegex.test(value)) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
              value = +value;
            } else if (key === "client_no_context_takeover" || key === "server_no_context_takeover") {
              if (value !== true) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
            } else {
              throw new Error(`Unknown parameter "${key}"`);
            }
            params[key] = value;
          });
        });
        return configurations;
      }
      /**
       * Decompress data. Concurrency limited.
       *
       * @param {Buffer} data Compressed data
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @public
       */
      decompress(data, fin, callback) {
        zlibLimiter.add((done) => {
          this._decompress(data, fin, (err, result) => {
            done();
            callback(err, result);
          });
        });
      }
      /**
       * Compress data. Concurrency limited.
       *
       * @param {(Buffer|String)} data Data to compress
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @public
       */
      compress(data, fin, callback) {
        zlibLimiter.add((done) => {
          this._compress(data, fin, (err, result) => {
            done();
            callback(err, result);
          });
        });
      }
      /**
       * Decompress data.
       *
       * @param {Buffer} data Compressed data
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @private
       */
      _decompress(data, fin, callback) {
        const endpoint = this._isServer ? "client" : "server";
        if (!this._inflate) {
          const key = `${endpoint}_max_window_bits`;
          const windowBits = typeof this.params[key] !== "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key];
          this._inflate = zlib.createInflateRaw({
            ...this._options.zlibInflateOptions,
            windowBits
          });
          this._inflate[kPerMessageDeflate] = this;
          this._inflate[kTotalLength] = 0;
          this._inflate[kBuffers] = [];
          this._inflate.on("error", inflateOnError);
          this._inflate.on("data", inflateOnData);
        }
        this._inflate[kCallback] = callback;
        this._inflate.write(data);
        if (fin) this._inflate.write(TRAILER);
        this._inflate.flush(() => {
          if (!this._inflate) {
            return;
          }
          const concat = fin ? bufferUtil.concat : bufferUtil.concatSlow;
          const data2 = concat(this._inflate[kBuffers], this._inflate[kTotalLength]);
          if (this._inflate._readableState.endEmitted) {
            this._inflate.close();
            this._inflate = null;
          } else {
            this._inflate[kTotalLength] = 0;
            this._inflate[kBuffers] = [];
            if (fin && this.params[`${endpoint}_no_context_takeover`]) {
              this._inflate.reset();
            }
          }
          callback(null, data2);
        });
      }
      /**
       * Compress data.
       *
       * @param {(Buffer|String)} data Data to compress
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @private
       */
      _compress(data, fin, callback) {
        const endpoint = this._isServer ? "server" : "client";
        if (!this._deflate) {
          const key = `${endpoint}_max_window_bits`;
          const windowBits = typeof this.params[key] !== "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key];
          this._deflate = zlib.createDeflateRaw({
            ...this._options.zlibDeflateOptions,
            windowBits
          });
          this._deflate[kTotalLength] = 0;
          this._deflate[kBuffers] = [];
          this._deflate.on("data", deflateOnData);
        }
        this._deflate[kCallback] = callback;
        this._deflate.write(data);
        this._deflate.flush(zlib.Z_SYNC_FLUSH, () => {
          if (!this._deflate) {
            return;
          }
          let data2 = bufferUtil.concat(
            this._deflate[kBuffers],
            this._deflate[kTotalLength]
          );
          if (fin) {
            data2 = new FastBuffer(data2.buffer, data2.byteOffset, data2.length - 4);
          }
          this._deflate[kCallback] = null;
          this._deflate[kTotalLength] = 0;
          this._deflate[kBuffers] = [];
          if (fin && this.params[`${endpoint}_no_context_takeover`]) {
            this._deflate.reset();
          }
          callback(null, data2);
        });
      }
    };
    module.exports = PerMessageDeflate2;
    function deflateOnData(chunk) {
      this[kBuffers].push(chunk);
      this[kTotalLength] += chunk.length;
    }
    function inflateOnData(chunk) {
      this[kTotalLength] += chunk.length;
      if (this[kPerMessageDeflate]._maxPayload < 1 || this[kTotalLength] <= this[kPerMessageDeflate]._maxPayload) {
        this[kBuffers].push(chunk);
        return;
      }
      this.removeListener("data", inflateOnData);
      this.removeListener("error", inflateOnError);
      this.on("error", NOOP);
      this.close();
      this[kPerMessageDeflate]._inflate = null;
      const err = new RangeError("Max payload size exceeded");
      err.code = "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH";
      err[kStatusCode] = 1009;
      this[kCallback](err);
    }
    function inflateOnError(err) {
      this[kPerMessageDeflate]._inflate = null;
      err[kStatusCode] = 1007;
      this[kCallback](err);
    }
  }
});

// node_modules/ws/lib/validation.js
var require_validation = __commonJS({
  "node_modules/ws/lib/validation.js"(exports, module) {
    "use strict";
    var { isUtf8 } = __require("buffer");
    var { hasBlob } = require_constants();
    var tokenChars = [
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      // 0 - 15
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      // 16 - 31
      0,
      1,
      0,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      1,
      1,
      0,
      1,
      1,
      0,
      // 32 - 47
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      0,
      0,
      0,
      // 48 - 63
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      // 64 - 79
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      1,
      1,
      // 80 - 95
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      // 96 - 111
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      1,
      0,
      1,
      0
      // 112 - 127
    ];
    function isValidStatusCode(code) {
      return code >= 1e3 && code <= 1014 && code !== 1004 && code !== 1005 && code !== 1006 || code >= 3e3 && code <= 4999;
    }
    function _isValidUTF8(buf) {
      const len = buf.length;
      let i = 0;
      while (i < len) {
        if ((buf[i] & 128) === 0) {
          i++;
        } else if ((buf[i] & 224) === 192) {
          if (i + 1 === len || (buf[i + 1] & 192) !== 128 || (buf[i] & 254) === 192) {
            return false;
          }
          i += 2;
        } else if ((buf[i] & 240) === 224) {
          if (i + 2 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || buf[i] === 224 && (buf[i + 1] & 224) === 128 || // Overlong
          buf[i] === 237 && (buf[i + 1] & 224) === 160) {
            return false;
          }
          i += 3;
        } else if ((buf[i] & 248) === 240) {
          if (i + 3 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || (buf[i + 3] & 192) !== 128 || buf[i] === 240 && (buf[i + 1] & 240) === 128 || // Overlong
          buf[i] === 244 && buf[i + 1] > 143 || buf[i] > 244) {
            return false;
          }
          i += 4;
        } else {
          return false;
        }
      }
      return true;
    }
    function isBlob(value) {
      return hasBlob && typeof value === "object" && typeof value.arrayBuffer === "function" && typeof value.type === "string" && typeof value.stream === "function" && (value[Symbol.toStringTag] === "Blob" || value[Symbol.toStringTag] === "File");
    }
    module.exports = {
      isBlob,
      isValidStatusCode,
      isValidUTF8: _isValidUTF8,
      tokenChars
    };
    if (isUtf8) {
      module.exports.isValidUTF8 = function(buf) {
        return buf.length < 24 ? _isValidUTF8(buf) : isUtf8(buf);
      };
    } else if (!process.env.WS_NO_UTF_8_VALIDATE) {
      try {
        const isValidUTF8 = __require("utf-8-validate");
        module.exports.isValidUTF8 = function(buf) {
          return buf.length < 32 ? _isValidUTF8(buf) : isValidUTF8(buf);
        };
      } catch (e) {
      }
    }
  }
});

// node_modules/ws/lib/receiver.js
var require_receiver = __commonJS({
  "node_modules/ws/lib/receiver.js"(exports, module) {
    "use strict";
    var { Writable } = __require("stream");
    var PerMessageDeflate2 = require_permessage_deflate();
    var {
      BINARY_TYPES,
      EMPTY_BUFFER,
      kStatusCode,
      kWebSocket
    } = require_constants();
    var { concat, toArrayBuffer, unmask } = require_buffer_util();
    var { isValidStatusCode, isValidUTF8 } = require_validation();
    var FastBuffer = Buffer[Symbol.species];
    var GET_INFO = 0;
    var GET_PAYLOAD_LENGTH_16 = 1;
    var GET_PAYLOAD_LENGTH_64 = 2;
    var GET_MASK = 3;
    var GET_DATA = 4;
    var INFLATING = 5;
    var DEFER_EVENT = 6;
    var Receiver2 = class extends Writable {
      /**
       * Creates a Receiver instance.
       *
       * @param {Object} [options] Options object
       * @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {String} [options.binaryType=nodebuffer] The type for binary data
       * @param {Object} [options.extensions] An object containing the negotiated
       *     extensions
       * @param {Boolean} [options.isServer=false] Specifies whether to operate in
       *     client or server mode
       * @param {Number} [options.maxBufferedChunks=0] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=0] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=0] The maximum allowed message length
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       */
      constructor(options = {}) {
        super();
        this._allowSynchronousEvents = options.allowSynchronousEvents !== void 0 ? options.allowSynchronousEvents : true;
        this._binaryType = options.binaryType || BINARY_TYPES[0];
        this._extensions = options.extensions || {};
        this._isServer = !!options.isServer;
        this._maxBufferedChunks = options.maxBufferedChunks | 0;
        this._maxFragments = options.maxFragments | 0;
        this._maxPayload = options.maxPayload | 0;
        this._skipUTF8Validation = !!options.skipUTF8Validation;
        this[kWebSocket] = void 0;
        this._bufferedBytes = 0;
        this._buffers = [];
        this._headIndex = 0;
        this._compressed = false;
        this._payloadLength = 0;
        this._mask = void 0;
        this._fragmented = 0;
        this._masked = false;
        this._fin = false;
        this._opcode = 0;
        this._totalPayloadLength = 0;
        this._messageLength = 0;
        this._numFragments = 0;
        this._fragments = [];
        this._errored = false;
        this._loop = false;
        this._state = GET_INFO;
      }
      /**
       * Implements `Writable.prototype._write()`.
       *
       * @param {Buffer} chunk The chunk of data to write
       * @param {String} encoding The character encoding of `chunk`
       * @param {Function} cb Callback
       * @private
       */
      _write(chunk, encoding, cb) {
        if (this._errored || this._opcode === 8 && this._state === GET_INFO) {
          cb();
          return;
        }
        if (this._maxBufferedChunks > 0 && this._buffers.length >= this._maxBufferedChunks) {
          cb(
            this.createError(
              RangeError,
              "Too many buffered chunks",
              false,
              1008,
              "WS_ERR_TOO_MANY_BUFFERED_PARTS"
            )
          );
          return;
        }
        this._bufferedBytes += chunk.length;
        this._buffers.push(chunk);
        this.startLoop(cb);
      }
      /**
       * Consumes `n` bytes from the buffered data.
       *
       * @param {Number} n The number of bytes to consume
       * @return {Buffer} The consumed bytes
       * @private
       */
      consume(n) {
        this._bufferedBytes -= n;
        const head = this._buffers[this._headIndex];
        if (n === head.length) {
          this._headIndex++;
          if (!this._fin && !this._compressed && this._state === GET_DATA && head.length !== head.buffer.byteLength) {
            const dst2 = Buffer.allocUnsafeSlow(n);
            dst2.set(head);
            return dst2;
          }
          return head;
        }
        if (n < head.length) {
          this._buffers[this._headIndex] = new FastBuffer(
            head.buffer,
            head.byteOffset + n,
            head.length - n
          );
          if (!this._fin && !this._compressed && this._state === GET_DATA) {
            const dst2 = Buffer.allocUnsafeSlow(n);
            dst2.set(new Uint8Array(head.buffer, head.byteOffset, n));
            return dst2;
          }
          return new FastBuffer(head.buffer, head.byteOffset, n);
        }
        let dst;
        if (!this._fin && !this._compressed && this._state === GET_DATA) {
          dst = Buffer.allocUnsafeSlow(n);
        } else {
          dst = Buffer.allocUnsafe(n);
        }
        do {
          const buf = this._buffers[this._headIndex];
          const offset = dst.length - n;
          if (n >= buf.length) {
            dst.set(buf, offset);
            this._headIndex++;
          } else {
            dst.set(new Uint8Array(buf.buffer, buf.byteOffset, n), offset);
            this._buffers[this._headIndex] = new FastBuffer(
              buf.buffer,
              buf.byteOffset + n,
              buf.length - n
            );
          }
          n -= buf.length;
        } while (n > 0);
        return dst;
      }
      /**
       * Flushes already consumed buffers.
       *
       * @private
       */
      flushConsumedBuffers() {
        if (this._headIndex === 0) return;
        this._buffers.splice(0, this._headIndex);
        this._headIndex = 0;
      }
      /**
       * Starts the parsing loop.
       *
       * @param {Function} cb Callback
       * @private
       */
      startLoop(cb) {
        this._loop = true;
        do {
          switch (this._state) {
            case GET_INFO:
              this.getInfo(cb);
              break;
            case GET_PAYLOAD_LENGTH_16:
              this.getPayloadLength16(cb);
              break;
            case GET_PAYLOAD_LENGTH_64:
              this.getPayloadLength64(cb);
              break;
            case GET_MASK:
              this.getMask();
              break;
            case GET_DATA:
              this.getData(cb);
              break;
            case INFLATING:
            case DEFER_EVENT:
              this.flushConsumedBuffers();
              this._loop = false;
              return;
          }
        } while (this._loop);
        this.flushConsumedBuffers();
        if (!this._errored) cb();
      }
      /**
       * Reads the first two bytes of a frame.
       *
       * @param {Function} cb Callback
       * @private
       */
      getInfo(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = false;
          return;
        }
        let buf = this._buffers[this._headIndex];
        if (buf.length > 2) {
          this._bufferedBytes -= 2;
          this._buffers[this._headIndex] = new FastBuffer(
            buf.buffer,
            buf.byteOffset + 2,
            buf.length - 2
          );
        } else {
          buf = this.consume(2);
        }
        if ((buf[0] & 48) !== 0) {
          const error = this.createError(
            RangeError,
            "RSV2 and RSV3 must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_RSV_2_3"
          );
          cb(error);
          return;
        }
        const compressed = (buf[0] & 64) === 64;
        if (compressed && !this._extensions[PerMessageDeflate2.extensionName]) {
          const error = this.createError(
            RangeError,
            "RSV1 must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_RSV_1"
          );
          cb(error);
          return;
        }
        this._fin = (buf[0] & 128) === 128;
        this._opcode = buf[0] & 15;
        this._payloadLength = buf[1] & 127;
        if (this._opcode === 0) {
          if (compressed) {
            const error = this.createError(
              RangeError,
              "RSV1 must be clear",
              true,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (!this._fragmented) {
            const error = this.createError(
              RangeError,
              "invalid opcode 0",
              true,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._opcode = this._fragmented;
        } else if (this._opcode === 1 || this._opcode === 2) {
          if (this._fragmented) {
            const error = this.createError(
              RangeError,
              `invalid opcode ${this._opcode}`,
              true,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._compressed = compressed;
        } else if (this._opcode > 7 && this._opcode < 11) {
          if (!this._fin) {
            const error = this.createError(
              RangeError,
              "FIN must be set",
              true,
              1002,
              "WS_ERR_EXPECTED_FIN"
            );
            cb(error);
            return;
          }
          if (compressed) {
            const error = this.createError(
              RangeError,
              "RSV1 must be clear",
              true,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (this._payloadLength > 125 || this._opcode === 8 && this._payloadLength === 1) {
            const error = this.createError(
              RangeError,
              `invalid payload length ${this._payloadLength}`,
              true,
              1002,
              "WS_ERR_INVALID_CONTROL_PAYLOAD_LENGTH"
            );
            cb(error);
            return;
          }
        } else {
          const error = this.createError(
            RangeError,
            `invalid opcode ${this._opcode}`,
            true,
            1002,
            "WS_ERR_INVALID_OPCODE"
          );
          cb(error);
          return;
        }
        if (!this._fin && !this._fragmented) this._fragmented = this._opcode;
        this._masked = (buf[1] & 128) === 128;
        if (this._isServer) {
          if (!this._masked) {
            const error = this.createError(
              RangeError,
              "MASK must be set",
              true,
              1002,
              "WS_ERR_EXPECTED_MASK"
            );
            cb(error);
            return;
          }
        } else if (this._masked) {
          const error = this.createError(
            RangeError,
            "MASK must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_MASK"
          );
          cb(error);
          return;
        }
        if (this._payloadLength === 126) this._state = GET_PAYLOAD_LENGTH_16;
        else if (this._payloadLength === 127) this._state = GET_PAYLOAD_LENGTH_64;
        else this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+16).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength16(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = false;
          return;
        }
        this._payloadLength = this.consume(2).readUInt16BE(0);
        this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+64).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength64(cb) {
        if (this._bufferedBytes < 8) {
          this._loop = false;
          return;
        }
        const buf = this.consume(8);
        const num = buf.readUInt32BE(0);
        if (num > Math.pow(2, 53 - 32) - 1) {
          const error = this.createError(
            RangeError,
            "Unsupported WebSocket frame: payload length > 2^53 - 1",
            false,
            1009,
            "WS_ERR_UNSUPPORTED_DATA_PAYLOAD_LENGTH"
          );
          cb(error);
          return;
        }
        this._payloadLength = num * Math.pow(2, 32) + buf.readUInt32BE(4);
        this.haveLength(cb);
      }
      /**
       * Payload length has been read.
       *
       * @param {Function} cb Callback
       * @private
       */
      haveLength(cb) {
        if (this._payloadLength && this._opcode < 8) {
          this._totalPayloadLength += this._payloadLength;
          if (this._totalPayloadLength > this._maxPayload && this._maxPayload > 0) {
            const error = this.createError(
              RangeError,
              "Max payload size exceeded",
              false,
              1009,
              "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
            );
            cb(error);
            return;
          }
        }
        if (this._masked) this._state = GET_MASK;
        else this._state = GET_DATA;
      }
      /**
       * Reads mask bytes.
       *
       * @private
       */
      getMask() {
        if (this._bufferedBytes < 4) {
          this._loop = false;
          return;
        }
        this._mask = this.consume(4);
        this._state = GET_DATA;
      }
      /**
       * Reads data bytes.
       *
       * @param {Function} cb Callback
       * @private
       */
      getData(cb) {
        let data = EMPTY_BUFFER;
        if (this._payloadLength) {
          if (this._bufferedBytes < this._payloadLength) {
            this._loop = false;
            return;
          }
          data = this.consume(this._payloadLength);
          if (this._masked && (this._mask[0] | this._mask[1] | this._mask[2] | this._mask[3]) !== 0) {
            unmask(data, this._mask);
          }
        }
        this._mask = void 0;
        if (this._opcode > 7) {
          this.controlMessage(data, cb);
          return;
        }
        if (this._maxFragments > 0 && ++this._numFragments > this._maxFragments) {
          const error = this.createError(
            RangeError,
            "Too many message fragments",
            false,
            1008,
            "WS_ERR_TOO_MANY_BUFFERED_PARTS"
          );
          cb(error);
          return;
        }
        if (this._compressed) {
          this._state = INFLATING;
          this.decompress(data, cb);
          return;
        }
        if (data.length) {
          this._messageLength = this._totalPayloadLength;
          this._fragments.push(data);
        }
        this.dataMessage(cb);
      }
      /**
       * Decompresses data.
       *
       * @param {Buffer} data Compressed data
       * @param {Function} cb Callback
       * @private
       */
      decompress(data, cb) {
        const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
        perMessageDeflate.decompress(data, this._fin, (err, buf) => {
          if (err) return cb(err);
          if (buf.length) {
            this._messageLength += buf.length;
            if (this._messageLength > this._maxPayload && this._maxPayload > 0) {
              const error = this.createError(
                RangeError,
                "Max payload size exceeded",
                false,
                1009,
                "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
              );
              cb(error);
              return;
            }
            this._fragments.push(buf);
          }
          this.dataMessage(cb);
          if (this._state === GET_INFO) this.startLoop(cb);
        });
      }
      /**
       * Handles a data message.
       *
       * @param {Function} cb Callback
       * @private
       */
      dataMessage(cb) {
        if (!this._fin) {
          this._state = GET_INFO;
          return;
        }
        const messageLength = this._messageLength;
        const fragments = this._fragments;
        this._totalPayloadLength = 0;
        this._messageLength = 0;
        this._fragmented = 0;
        this._numFragments = 0;
        this._fragments = [];
        if (this._opcode === 2) {
          let data;
          if (this._binaryType === "nodebuffer") {
            data = concat(fragments, messageLength);
          } else if (this._binaryType === "arraybuffer") {
            data = toArrayBuffer(concat(fragments, messageLength));
          } else if (this._binaryType === "blob") {
            data = new Blob(fragments);
          } else {
            data = fragments;
          }
          if (this._allowSynchronousEvents) {
            this.emit("message", data, true);
            this._state = GET_INFO;
          } else {
            this._state = DEFER_EVENT;
            setImmediate(() => {
              this.emit("message", data, true);
              this._state = GET_INFO;
              this.startLoop(cb);
            });
          }
        } else {
          const buf = concat(fragments, messageLength);
          if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
            const error = this.createError(
              Error,
              "invalid UTF-8 sequence",
              true,
              1007,
              "WS_ERR_INVALID_UTF8"
            );
            cb(error);
            return;
          }
          if (this._state === INFLATING || this._allowSynchronousEvents) {
            this.emit("message", buf, false);
            this._state = GET_INFO;
          } else {
            this._state = DEFER_EVENT;
            setImmediate(() => {
              this.emit("message", buf, false);
              this._state = GET_INFO;
              this.startLoop(cb);
            });
          }
        }
      }
      /**
       * Handles a control message.
       *
       * @param {Buffer} data Data to handle
       * @return {(Error|RangeError|undefined)} A possible error
       * @private
       */
      controlMessage(data, cb) {
        if (this._opcode === 8) {
          if (data.length === 0) {
            this._loop = false;
            this.emit("conclude", 1005, EMPTY_BUFFER);
            this.end();
          } else {
            const code = data.readUInt16BE(0);
            if (!isValidStatusCode(code)) {
              const error = this.createError(
                RangeError,
                `invalid status code ${code}`,
                true,
                1002,
                "WS_ERR_INVALID_CLOSE_CODE"
              );
              cb(error);
              return;
            }
            const buf = new FastBuffer(
              data.buffer,
              data.byteOffset + 2,
              data.length - 2
            );
            if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
              const error = this.createError(
                Error,
                "invalid UTF-8 sequence",
                true,
                1007,
                "WS_ERR_INVALID_UTF8"
              );
              cb(error);
              return;
            }
            this._loop = false;
            this.emit("conclude", code, buf);
            this.end();
          }
          this._state = GET_INFO;
          return;
        }
        if (this._allowSynchronousEvents) {
          this.emit(this._opcode === 9 ? "ping" : "pong", data);
          this._state = GET_INFO;
        } else {
          this._state = DEFER_EVENT;
          setImmediate(() => {
            this.emit(this._opcode === 9 ? "ping" : "pong", data);
            this._state = GET_INFO;
            this.startLoop(cb);
          });
        }
      }
      /**
       * Builds an error object.
       *
       * @param {function(new:Error|RangeError)} ErrorCtor The error constructor
       * @param {String} message The error message
       * @param {Boolean} prefix Specifies whether or not to add a default prefix to
       *     `message`
       * @param {Number} statusCode The status code
       * @param {String} errorCode The exposed error code
       * @return {(Error|RangeError)} The error
       * @private
       */
      createError(ErrorCtor, message, prefix, statusCode, errorCode) {
        this._loop = false;
        this._errored = true;
        const err = new ErrorCtor(
          prefix ? `Invalid WebSocket frame: ${message}` : message
        );
        Error.captureStackTrace(err, this.createError);
        err.code = errorCode;
        err[kStatusCode] = statusCode;
        return err;
      }
    };
    module.exports = Receiver2;
  }
});

// node_modules/ws/lib/sender.js
var require_sender = __commonJS({
  "node_modules/ws/lib/sender.js"(exports, module) {
    "use strict";
    var { Duplex } = __require("stream");
    var { randomFillSync } = __require("crypto");
    var {
      types: { isUint8Array }
    } = __require("util");
    var PerMessageDeflate2 = require_permessage_deflate();
    var { EMPTY_BUFFER, kWebSocket, NOOP } = require_constants();
    var { isBlob, isValidStatusCode } = require_validation();
    var { mask: applyMask, toBuffer } = require_buffer_util();
    var kByteLength = /* @__PURE__ */ Symbol("kByteLength");
    var maskBuffer = Buffer.alloc(4);
    var RANDOM_POOL_SIZE = 8 * 1024;
    var randomPool;
    var randomPoolPointer = RANDOM_POOL_SIZE;
    var DEFAULT = 0;
    var DEFLATING = 1;
    var GET_BLOB_DATA = 2;
    var Sender2 = class _Sender {
      /**
       * Creates a Sender instance.
       *
       * @param {Duplex} socket The connection socket
       * @param {Object} [extensions] An object containing the negotiated extensions
       * @param {Function} [generateMask] The function used to generate the masking
       *     key
       */
      constructor(socket, extensions, generateMask) {
        this._extensions = extensions || {};
        if (generateMask) {
          this._generateMask = generateMask;
          this._maskBuffer = Buffer.alloc(4);
        }
        this._socket = socket;
        this._firstFragment = true;
        this._compress = false;
        this._bufferedBytes = 0;
        this._queue = [];
        this._state = DEFAULT;
        this.onerror = NOOP;
        this[kWebSocket] = void 0;
      }
      /**
       * Frames a piece of data according to the HyBi WebSocket protocol.
       *
       * @param {(Buffer|String)} data The data to frame
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @return {(Buffer|String)[]} The framed data
       * @public
       */
      static frame(data, options) {
        let mask;
        let merge = false;
        let offset = 2;
        let skipMasking = false;
        if (options.mask) {
          mask = options.maskBuffer || maskBuffer;
          if (options.generateMask) {
            options.generateMask(mask);
          } else {
            if (randomPoolPointer === RANDOM_POOL_SIZE) {
              if (randomPool === void 0) {
                randomPool = Buffer.alloc(RANDOM_POOL_SIZE);
              }
              randomFillSync(randomPool, 0, RANDOM_POOL_SIZE);
              randomPoolPointer = 0;
            }
            mask[0] = randomPool[randomPoolPointer++];
            mask[1] = randomPool[randomPoolPointer++];
            mask[2] = randomPool[randomPoolPointer++];
            mask[3] = randomPool[randomPoolPointer++];
          }
          skipMasking = (mask[0] | mask[1] | mask[2] | mask[3]) === 0;
          offset = 6;
        }
        let dataLength;
        if (typeof data === "string") {
          if ((!options.mask || skipMasking) && options[kByteLength] !== void 0) {
            dataLength = options[kByteLength];
          } else {
            data = Buffer.from(data);
            dataLength = data.length;
          }
        } else {
          dataLength = data.length;
          merge = options.mask && options.readOnly && !skipMasking;
        }
        let payloadLength = dataLength;
        if (dataLength >= 65536) {
          offset += 8;
          payloadLength = 127;
        } else if (dataLength > 125) {
          offset += 2;
          payloadLength = 126;
        }
        const target = Buffer.allocUnsafe(merge ? dataLength + offset : offset);
        target[0] = options.fin ? options.opcode | 128 : options.opcode;
        if (options.rsv1) target[0] |= 64;
        target[1] = payloadLength;
        if (payloadLength === 126) {
          target.writeUInt16BE(dataLength, 2);
        } else if (payloadLength === 127) {
          target[2] = target[3] = 0;
          target.writeUIntBE(dataLength, 4, 6);
        }
        if (!options.mask) {
          return dataLength ? [target, data] : [target];
        }
        target[1] |= 128;
        target[offset - 4] = mask[0];
        target[offset - 3] = mask[1];
        target[offset - 2] = mask[2];
        target[offset - 1] = mask[3];
        if (!dataLength) return [target];
        if (skipMasking) return [target, data];
        if (merge) {
          applyMask(data, mask, target, offset, dataLength);
          return [target];
        }
        applyMask(data, mask, data, 0, dataLength);
        return [target, data];
      }
      /**
       * Sends a close message to the other peer.
       *
       * @param {Number} [code] The status code component of the body
       * @param {(String|Buffer)} [data] The message component of the body
       * @param {Boolean} [mask=false] Specifies whether or not to mask the message
       * @param {Function} [cb] Callback
       * @public
       */
      close(code, data, mask, cb) {
        let buf;
        if (code === void 0) {
          buf = EMPTY_BUFFER;
        } else if (typeof code !== "number" || !isValidStatusCode(code)) {
          throw new TypeError("First argument must be a valid error code number");
        } else if (data === void 0 || !data.length) {
          buf = Buffer.allocUnsafe(2);
          buf.writeUInt16BE(code, 0);
        } else {
          const length = Buffer.byteLength(data);
          if (length > 123) {
            throw new RangeError("The message must not be greater than 123 bytes");
          }
          buf = Buffer.allocUnsafe(2 + length);
          buf.writeUInt16BE(code, 0);
          if (typeof data === "string") {
            buf.write(data, 2);
          } else if (isUint8Array(data)) {
            buf.set(data, 2);
          } else {
            throw new TypeError("Second argument must be a string or a Uint8Array");
          }
        }
        const options = {
          [kByteLength]: buf.length,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 8,
          readOnly: false,
          rsv1: false
        };
        if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, buf, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(buf, options), cb);
        }
      }
      /**
       * Sends a ping message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Boolean} [mask=false] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback
       * @public
       */
      ping(data, mask, cb) {
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (byteLength > 125) {
          throw new RangeError("The data size must not be greater than 125 bytes");
        }
        const options = {
          [kByteLength]: byteLength,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 9,
          readOnly,
          rsv1: false
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, false, options, cb]);
          } else {
            this.getBlobData(data, false, options, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(data, options), cb);
        }
      }
      /**
       * Sends a pong message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Boolean} [mask=false] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback
       * @public
       */
      pong(data, mask, cb) {
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (byteLength > 125) {
          throw new RangeError("The data size must not be greater than 125 bytes");
        }
        const options = {
          [kByteLength]: byteLength,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 10,
          readOnly,
          rsv1: false
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, false, options, cb]);
          } else {
            this.getBlobData(data, false, options, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(data, options), cb);
        }
      }
      /**
       * Sends a data message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Object} options Options object
       * @param {Boolean} [options.binary=false] Specifies whether `data` is binary
       *     or text
       * @param {Boolean} [options.compress=false] Specifies whether or not to
       *     compress `data`
       * @param {Boolean} [options.fin=false] Specifies whether the fragment is the
       *     last one
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Function} [cb] Callback
       * @public
       */
      send(data, options, cb) {
        const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
        let opcode = options.binary ? 2 : 1;
        let rsv1 = options.compress;
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (this._firstFragment) {
          this._firstFragment = false;
          if (rsv1 && perMessageDeflate && perMessageDeflate.params[perMessageDeflate._isServer ? "server_no_context_takeover" : "client_no_context_takeover"]) {
            rsv1 = byteLength >= perMessageDeflate._threshold;
          }
          this._compress = rsv1;
        } else {
          rsv1 = false;
          opcode = 0;
        }
        if (options.fin) this._firstFragment = true;
        const opts = {
          [kByteLength]: byteLength,
          fin: options.fin,
          generateMask: this._generateMask,
          mask: options.mask,
          maskBuffer: this._maskBuffer,
          opcode,
          readOnly,
          rsv1
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, this._compress, opts, cb]);
          } else {
            this.getBlobData(data, this._compress, opts, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, this._compress, opts, cb]);
        } else {
          this.dispatch(data, this._compress, opts, cb);
        }
      }
      /**
       * Gets the contents of a blob as binary data.
       *
       * @param {Blob} blob The blob
       * @param {Boolean} [compress=false] Specifies whether or not to compress
       *     the data
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @param {Function} [cb] Callback
       * @private
       */
      getBlobData(blob, compress, options, cb) {
        this._bufferedBytes += options[kByteLength];
        this._state = GET_BLOB_DATA;
        blob.arrayBuffer().then((arrayBuffer) => {
          if (this._socket.destroyed) {
            const err = new Error(
              "The socket was closed while the blob was being read"
            );
            process.nextTick(callCallbacks, this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength];
          const data = toBuffer(arrayBuffer);
          if (!compress) {
            this._state = DEFAULT;
            this.sendFrame(_Sender.frame(data, options), cb);
            this.dequeue();
          } else {
            this.dispatch(data, compress, options, cb);
          }
        }).catch((err) => {
          process.nextTick(onError, this, err, cb);
        });
      }
      /**
       * Dispatches a message.
       *
       * @param {(Buffer|String)} data The message to send
       * @param {Boolean} [compress=false] Specifies whether or not to compress
       *     `data`
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @param {Function} [cb] Callback
       * @private
       */
      dispatch(data, compress, options, cb) {
        if (!compress) {
          this.sendFrame(_Sender.frame(data, options), cb);
          return;
        }
        const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
        this._bufferedBytes += options[kByteLength];
        this._state = DEFLATING;
        perMessageDeflate.compress(data, options.fin, (_, buf) => {
          if (this._socket.destroyed) {
            const err = new Error(
              "The socket was closed while data was being compressed"
            );
            callCallbacks(this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength];
          this._state = DEFAULT;
          options.readOnly = false;
          this.sendFrame(_Sender.frame(buf, options), cb);
          this.dequeue();
        });
      }
      /**
       * Executes queued send operations.
       *
       * @private
       */
      dequeue() {
        while (this._state === DEFAULT && this._queue.length) {
          const params = this._queue.shift();
          this._bufferedBytes -= params[3][kByteLength];
          Reflect.apply(params[0], this, params.slice(1));
        }
      }
      /**
       * Enqueues a send operation.
       *
       * @param {Array} params Send operation parameters.
       * @private
       */
      enqueue(params) {
        this._bufferedBytes += params[3][kByteLength];
        this._queue.push(params);
      }
      /**
       * Sends a frame.
       *
       * @param {(Buffer | String)[]} list The frame to send
       * @param {Function} [cb] Callback
       * @private
       */
      sendFrame(list2, cb) {
        if (list2.length === 2) {
          this._socket.cork();
          this._socket.write(list2[0]);
          this._socket.write(list2[1], cb);
          this._socket.uncork();
        } else {
          this._socket.write(list2[0], cb);
        }
      }
    };
    module.exports = Sender2;
    function callCallbacks(sender, err, cb) {
      if (typeof cb === "function") cb(err);
      for (let i = 0; i < sender._queue.length; i++) {
        const params = sender._queue[i];
        const callback = params[params.length - 1];
        if (typeof callback === "function") callback(err);
      }
    }
    function onError(sender, err, cb) {
      callCallbacks(sender, err, cb);
      sender.onerror(err);
    }
  }
});

// node_modules/ws/lib/event-target.js
var require_event_target = __commonJS({
  "node_modules/ws/lib/event-target.js"(exports, module) {
    "use strict";
    var { kForOnEventAttribute, kListener } = require_constants();
    var kCode = /* @__PURE__ */ Symbol("kCode");
    var kData = /* @__PURE__ */ Symbol("kData");
    var kError = /* @__PURE__ */ Symbol("kError");
    var kMessage = /* @__PURE__ */ Symbol("kMessage");
    var kReason = /* @__PURE__ */ Symbol("kReason");
    var kTarget = /* @__PURE__ */ Symbol("kTarget");
    var kType = /* @__PURE__ */ Symbol("kType");
    var kWasClean = /* @__PURE__ */ Symbol("kWasClean");
    var Event = class {
      /**
       * Create a new `Event`.
       *
       * @param {String} type The name of the event
       * @throws {TypeError} If the `type` argument is not specified
       */
      constructor(type) {
        this[kTarget] = null;
        this[kType] = type;
      }
      /**
       * @type {*}
       */
      get target() {
        return this[kTarget];
      }
      /**
       * @type {String}
       */
      get type() {
        return this[kType];
      }
    };
    Object.defineProperty(Event.prototype, "target", { enumerable: true });
    Object.defineProperty(Event.prototype, "type", { enumerable: true });
    var CloseEvent = class extends Event {
      /**
       * Create a new `CloseEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {Number} [options.code=0] The status code explaining why the
       *     connection was closed
       * @param {String} [options.reason=''] A human-readable string explaining why
       *     the connection was closed
       * @param {Boolean} [options.wasClean=false] Indicates whether or not the
       *     connection was cleanly closed
       */
      constructor(type, options = {}) {
        super(type);
        this[kCode] = options.code === void 0 ? 0 : options.code;
        this[kReason] = options.reason === void 0 ? "" : options.reason;
        this[kWasClean] = options.wasClean === void 0 ? false : options.wasClean;
      }
      /**
       * @type {Number}
       */
      get code() {
        return this[kCode];
      }
      /**
       * @type {String}
       */
      get reason() {
        return this[kReason];
      }
      /**
       * @type {Boolean}
       */
      get wasClean() {
        return this[kWasClean];
      }
    };
    Object.defineProperty(CloseEvent.prototype, "code", { enumerable: true });
    Object.defineProperty(CloseEvent.prototype, "reason", { enumerable: true });
    Object.defineProperty(CloseEvent.prototype, "wasClean", { enumerable: true });
    var ErrorEvent = class extends Event {
      /**
       * Create a new `ErrorEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {*} [options.error=null] The error that generated this event
       * @param {String} [options.message=''] The error message
       */
      constructor(type, options = {}) {
        super(type);
        this[kError] = options.error === void 0 ? null : options.error;
        this[kMessage] = options.message === void 0 ? "" : options.message;
      }
      /**
       * @type {*}
       */
      get error() {
        return this[kError];
      }
      /**
       * @type {String}
       */
      get message() {
        return this[kMessage];
      }
    };
    Object.defineProperty(ErrorEvent.prototype, "error", { enumerable: true });
    Object.defineProperty(ErrorEvent.prototype, "message", { enumerable: true });
    var MessageEvent = class extends Event {
      /**
       * Create a new `MessageEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {*} [options.data=null] The message content
       */
      constructor(type, options = {}) {
        super(type);
        this[kData] = options.data === void 0 ? null : options.data;
      }
      /**
       * @type {*}
       */
      get data() {
        return this[kData];
      }
    };
    Object.defineProperty(MessageEvent.prototype, "data", { enumerable: true });
    var EventTarget = {
      /**
       * Register an event listener.
       *
       * @param {String} type A string representing the event type to listen for
       * @param {(Function|Object)} handler The listener to add
       * @param {Object} [options] An options object specifies characteristics about
       *     the event listener
       * @param {Boolean} [options.once=false] A `Boolean` indicating that the
       *     listener should be invoked at most once after being added. If `true`,
       *     the listener would be automatically removed when invoked.
       * @public
       */
      addEventListener(type, handler, options = {}) {
        for (const listener of this.listeners(type)) {
          if (!options[kForOnEventAttribute] && listener[kListener] === handler && !listener[kForOnEventAttribute]) {
            return;
          }
        }
        let wrapper;
        if (type === "message") {
          wrapper = function onMessage(data, isBinary) {
            const event = new MessageEvent("message", {
              data: isBinary ? data : data.toString()
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "close") {
          wrapper = function onClose(code, message) {
            const event = new CloseEvent("close", {
              code,
              reason: message.toString(),
              wasClean: this._closeFrameReceived && this._closeFrameSent
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "error") {
          wrapper = function onError(error) {
            const event = new ErrorEvent("error", {
              error,
              message: error.message
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "open") {
          wrapper = function onOpen() {
            const event = new Event("open");
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else {
          return;
        }
        wrapper[kForOnEventAttribute] = !!options[kForOnEventAttribute];
        wrapper[kListener] = handler;
        if (options.once) {
          this.once(type, wrapper);
        } else {
          this.on(type, wrapper);
        }
      },
      /**
       * Remove an event listener.
       *
       * @param {String} type A string representing the event type to remove
       * @param {(Function|Object)} handler The listener to remove
       * @public
       */
      removeEventListener(type, handler) {
        for (const listener of this.listeners(type)) {
          if (listener[kListener] === handler && !listener[kForOnEventAttribute]) {
            this.removeListener(type, listener);
            break;
          }
        }
      }
    };
    module.exports = {
      CloseEvent,
      ErrorEvent,
      Event,
      EventTarget,
      MessageEvent
    };
    function callListener(listener, thisArg, event) {
      if (typeof listener === "object" && listener.handleEvent) {
        listener.handleEvent.call(listener, event);
      } else {
        listener.call(thisArg, event);
      }
    }
  }
});

// node_modules/ws/lib/extension.js
var require_extension = __commonJS({
  "node_modules/ws/lib/extension.js"(exports, module) {
    "use strict";
    var { tokenChars } = require_validation();
    function push(dest, name, elem) {
      if (dest[name] === void 0) dest[name] = [elem];
      else dest[name].push(elem);
    }
    function parse(header) {
      const offers = /* @__PURE__ */ Object.create(null);
      let params = /* @__PURE__ */ Object.create(null);
      let mustUnescape = false;
      let isEscaping = false;
      let inQuotes = false;
      let extensionName;
      let paramName;
      let start = -1;
      let code = -1;
      let end = -1;
      let i = 0;
      for (; i < header.length; i++) {
        code = header.charCodeAt(i);
        if (extensionName === void 0) {
          if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (i !== 0 && (code === 32 || code === 9)) {
            if (end === -1 && start !== -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            const name = header.slice(start, end);
            if (code === 44) {
              push(offers, name, params);
              params = /* @__PURE__ */ Object.create(null);
            } else {
              extensionName = name;
            }
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        } else if (paramName === void 0) {
          if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (code === 32 || code === 9) {
            if (end === -1 && start !== -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            push(params, header.slice(start, end), true);
            if (code === 44) {
              push(offers, extensionName, params);
              params = /* @__PURE__ */ Object.create(null);
              extensionName = void 0;
            }
            start = end = -1;
          } else if (code === 61 && start !== -1 && end === -1) {
            paramName = header.slice(start, i);
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        } else {
          if (isEscaping) {
            if (tokenChars[code] !== 1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (start === -1) start = i;
            else if (!mustUnescape) mustUnescape = true;
            isEscaping = false;
          } else if (inQuotes) {
            if (tokenChars[code] === 1) {
              if (start === -1) start = i;
            } else if (code === 34 && start !== -1) {
              inQuotes = false;
              end = i;
            } else if (code === 92) {
              isEscaping = true;
            } else {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
          } else if (code === 34 && header.charCodeAt(i - 1) === 61) {
            inQuotes = true;
          } else if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (start !== -1 && (code === 32 || code === 9)) {
            if (end === -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            let value = header.slice(start, end);
            if (mustUnescape) {
              value = value.replace(/\\/g, "");
              mustUnescape = false;
            }
            push(params, paramName, value);
            if (code === 44) {
              push(offers, extensionName, params);
              params = /* @__PURE__ */ Object.create(null);
              extensionName = void 0;
            }
            paramName = void 0;
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        }
      }
      if (start === -1 || inQuotes || code === 32 || code === 9) {
        throw new SyntaxError("Unexpected end of input");
      }
      if (end === -1) end = i;
      const token = header.slice(start, end);
      if (extensionName === void 0) {
        push(offers, token, params);
      } else {
        if (paramName === void 0) {
          push(params, token, true);
        } else if (mustUnescape) {
          push(params, paramName, token.replace(/\\/g, ""));
        } else {
          push(params, paramName, token);
        }
        push(offers, extensionName, params);
      }
      return offers;
    }
    function format(extensions) {
      return Object.keys(extensions).map((extension2) => {
        let configurations = extensions[extension2];
        if (!Array.isArray(configurations)) configurations = [configurations];
        return configurations.map((params) => {
          return [extension2].concat(
            Object.keys(params).map((k) => {
              let values = params[k];
              if (!Array.isArray(values)) values = [values];
              return values.map((v) => v === true ? k : `${k}=${v}`).join("; ");
            })
          ).join("; ");
        }).join(", ");
      }).join(", ");
    }
    module.exports = { format, parse };
  }
});

// node_modules/ws/lib/websocket.js
var require_websocket = __commonJS({
  "node_modules/ws/lib/websocket.js"(exports, module) {
    "use strict";
    var EventEmitter = __require("events");
    var https = __require("https");
    var http2 = __require("http");
    var net = __require("net");
    var querystring = __require("querystring");
    var tls = __require("tls");
    var { randomBytes, createHash } = __require("crypto");
    var { Duplex, Readable } = __require("stream");
    var { URL: URL2 } = __require("url");
    var PerMessageDeflate2 = require_permessage_deflate();
    var Receiver2 = require_receiver();
    var Sender2 = require_sender();
    var { isBlob } = require_validation();
    var {
      BINARY_TYPES,
      CLOSE_TIMEOUT,
      EMPTY_BUFFER,
      GUID,
      kForOnEventAttribute,
      kListener,
      kStatusCode,
      kWebSocket,
      NOOP
    } = require_constants();
    var {
      EventTarget: { addEventListener, removeEventListener }
    } = require_event_target();
    var { format, parse } = require_extension();
    var { toBuffer } = require_buffer_util();
    var kAborted = /* @__PURE__ */ Symbol("kAborted");
    var protocolVersions = [8, 13];
    var readyStates = ["CONNECTING", "OPEN", "CLOSING", "CLOSED"];
    var subprotocolRegex = /^[!#$%&'*+\-.0-9A-Z^_`|a-z~]+$/;
    var WebSocket2 = class _WebSocket extends EventEmitter {
      /**
       * Create a new `WebSocket`.
       *
       * @param {(String|URL)} address The URL to which to connect
       * @param {(String|String[])} [protocols] The subprotocols
       * @param {Object} [options] Connection options
       */
      constructor(address2, protocols, options) {
        super();
        this._binaryType = BINARY_TYPES[0];
        this._closeCode = 1006;
        this._closeFrameReceived = false;
        this._closeFrameSent = false;
        this._closeMessage = EMPTY_BUFFER;
        this._closeTimer = null;
        this._errorEmitted = false;
        this._extensions = {};
        this._paused = false;
        this._protocol = "";
        this._readyState = _WebSocket.CONNECTING;
        this._receiver = null;
        this._sender = null;
        this._socket = null;
        if (address2 !== null) {
          this._bufferedAmount = 0;
          this._isServer = false;
          this._redirects = 0;
          if (protocols === void 0) {
            if (!options || options.protocols === void 0) {
              protocols = [];
            } else if (Array.isArray(options.protocols)) {
              protocols = options.protocols;
            } else {
              protocols = [options.protocols];
            }
          } else if (!Array.isArray(protocols)) {
            if (typeof protocols === "object" && protocols !== null) {
              options = protocols;
              if (options.protocols === void 0) {
                protocols = [];
              } else if (Array.isArray(options.protocols)) {
                protocols = options.protocols;
              } else {
                protocols = [options.protocols];
              }
            } else {
              protocols = [protocols];
            }
          }
          options = initAsClient(this, address2, protocols, options);
        } else {
          this._isServer = true;
        }
        if (options.autoPong) {
          this._autoPong = true;
          this._autoPongComplete = () => autoPongComplete(this);
          this._pendingAutoPongs = 0;
          this._maxPendingAutoPongs = options.maxPendingAutoPongs | 0;
        }
        this._closeTimeout = options.closeTimeout;
      }
      /**
       * For historical reasons, the custom "nodebuffer" type is used by the default
       * instead of "blob".
       *
       * @type {String}
       */
      get binaryType() {
        return this._binaryType;
      }
      set binaryType(type) {
        if (!BINARY_TYPES.includes(type)) return;
        this._binaryType = type;
        if (this._receiver) this._receiver._binaryType = type;
      }
      /**
       * @type {Number}
       */
      get bufferedAmount() {
        if (!this._socket) return this._bufferedAmount;
        return this._socket._writableState.length + this._sender._bufferedBytes;
      }
      /**
       * @type {String}
       */
      get extensions() {
        return Object.keys(this._extensions).join();
      }
      /**
       * @type {Boolean}
       */
      get isPaused() {
        return this._paused;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onclose() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onerror() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onopen() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onmessage() {
        return null;
      }
      /**
       * @type {String}
       */
      get protocol() {
        return this._protocol;
      }
      /**
       * @type {Number}
       */
      get readyState() {
        return this._readyState;
      }
      /**
       * @type {String}
       */
      get url() {
        return this._url;
      }
      /**
       * Set up the socket and the internal resources.
       *
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Object} options Options object
       * @param {Boolean} [options.allowSynchronousEvents=false] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Number} [options.maxBufferedChunks=0] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=0] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=0] The maximum allowed message size
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       * @private
       */
      setSocket(socket, head, options) {
        const receiver = new Receiver2({
          allowSynchronousEvents: options.allowSynchronousEvents,
          binaryType: this.binaryType,
          extensions: this._extensions,
          isServer: this._isServer,
          maxBufferedChunks: options.maxBufferedChunks,
          maxFragments: options.maxFragments,
          maxPayload: options.maxPayload,
          skipUTF8Validation: options.skipUTF8Validation
        });
        const sender = new Sender2(socket, this._extensions, options.generateMask);
        this._receiver = receiver;
        this._sender = sender;
        this._socket = socket;
        receiver[kWebSocket] = this;
        sender[kWebSocket] = this;
        socket[kWebSocket] = this;
        receiver.on("conclude", receiverOnConclude);
        receiver.on("drain", receiverOnDrain);
        receiver.on("error", receiverOnError);
        receiver.on("message", receiverOnMessage);
        receiver.on("ping", receiverOnPing);
        receiver.on("pong", receiverOnPong);
        sender.onerror = senderOnError;
        if (socket.setTimeout) socket.setTimeout(0);
        if (socket.setNoDelay) socket.setNoDelay();
        if (head.length > 0) socket.unshift(head);
        socket.on("close", socketOnClose);
        socket.on("data", socketOnData);
        socket.on("end", socketOnEnd);
        socket.on("error", socketOnError);
        this._readyState = _WebSocket.OPEN;
        this.emit("open");
      }
      /**
       * Emit the `'close'` event.
       *
       * @private
       */
      emitClose() {
        if (!this._socket) {
          this._readyState = _WebSocket.CLOSED;
          this.emit("close", this._closeCode, this._closeMessage);
          return;
        }
        if (this._extensions[PerMessageDeflate2.extensionName]) {
          this._extensions[PerMessageDeflate2.extensionName].cleanup();
        }
        this._receiver.removeAllListeners();
        this._readyState = _WebSocket.CLOSED;
        this.emit("close", this._closeCode, this._closeMessage);
      }
      /**
       * Start a closing handshake.
       *
       *          +----------+   +-----------+   +----------+
       *     - - -|ws.close()|-->|close frame|-->|ws.close()|- - -
       *    |     +----------+   +-----------+   +----------+     |
       *          +----------+   +-----------+         |
       * CLOSING  |ws.close()|<--|close frame|<--+-----+       CLOSING
       *          +----------+   +-----------+   |
       *    |           |                        |   +---+        |
       *                +------------------------+-->|fin| - - - -
       *    |         +---+                      |   +---+
       *     - - - - -|fin|<---------------------+
       *              +---+
       *
       * @param {Number} [code] Status code explaining why the connection is closing
       * @param {(String|Buffer)} [data] The reason why the connection is
       *     closing
       * @public
       */
      close(code, data) {
        if (this.readyState === _WebSocket.CLOSED) return;
        if (this.readyState === _WebSocket.CONNECTING) {
          const msg = "WebSocket was closed before the connection was established";
          abortHandshake(this, this._req, msg);
          return;
        }
        if (this.readyState === _WebSocket.CLOSING) {
          if (this._closeFrameSent && (this._closeFrameReceived || this._receiver._writableState.errorEmitted)) {
            this._socket.end();
          }
          return;
        }
        this._sender.close(code, data, !this._isServer, (err) => {
          if (err) return;
          this._closeFrameSent = true;
          if (this._closeFrameReceived || this._receiver._writableState.errorEmitted) {
            this._socket.end();
          }
        });
        this._readyState = _WebSocket.CLOSING;
        setCloseTimer(this);
      }
      /**
       * Pause the socket.
       *
       * @public
       */
      pause() {
        if (this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED) {
          return;
        }
        this._paused = true;
        this._socket.pause();
      }
      /**
       * Send a ping.
       *
       * @param {*} [data] The data to send
       * @param {Boolean} [mask] Indicates whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when the ping is sent
       * @public
       */
      ping(data, mask, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof data === "function") {
          cb = data;
          data = mask = void 0;
        } else if (typeof mask === "function") {
          cb = mask;
          mask = void 0;
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        if (mask === void 0) mask = !this._isServer;
        this._sender.ping(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Send a pong.
       *
       * @param {*} [data] The data to send
       * @param {Boolean} [mask] Indicates whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when the pong is sent
       * @public
       */
      pong(data, mask, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof data === "function") {
          cb = data;
          data = mask = void 0;
        } else if (typeof mask === "function") {
          cb = mask;
          mask = void 0;
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        if (mask === void 0) mask = !this._isServer;
        this._sender.pong(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Resume the socket.
       *
       * @public
       */
      resume() {
        if (this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED) {
          return;
        }
        this._paused = false;
        if (!this._receiver._writableState.needDrain) this._socket.resume();
      }
      /**
       * Send a data message.
       *
       * @param {*} data The message to send
       * @param {Object} [options] Options object
       * @param {Boolean} [options.binary] Specifies whether `data` is binary or
       *     text
       * @param {Boolean} [options.compress] Specifies whether or not to compress
       *     `data`
       * @param {Boolean} [options.fin=true] Specifies whether the fragment is the
       *     last one
       * @param {Boolean} [options.mask] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when data is written out
       * @public
       */
      send(data, options, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof options === "function") {
          cb = options;
          options = {};
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        const opts = {
          binary: typeof data !== "string",
          mask: !this._isServer,
          compress: true,
          fin: true,
          ...options
        };
        if (!this._extensions[PerMessageDeflate2.extensionName]) {
          opts.compress = false;
        }
        this._sender.send(data || EMPTY_BUFFER, opts, cb);
      }
      /**
       * Forcibly close the connection.
       *
       * @public
       */
      terminate() {
        if (this.readyState === _WebSocket.CLOSED) return;
        if (this.readyState === _WebSocket.CONNECTING) {
          const msg = "WebSocket was closed before the connection was established";
          abortHandshake(this, this._req, msg);
          return;
        }
        if (this._socket) {
          this._readyState = _WebSocket.CLOSING;
          this._socket.destroy();
        }
      }
    };
    Object.defineProperty(WebSocket2, "CONNECTING", {
      enumerable: true,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket2.prototype, "CONNECTING", {
      enumerable: true,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket2, "OPEN", {
      enumerable: true,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket2.prototype, "OPEN", {
      enumerable: true,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket2, "CLOSING", {
      enumerable: true,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket2.prototype, "CLOSING", {
      enumerable: true,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket2, "CLOSED", {
      enumerable: true,
      value: readyStates.indexOf("CLOSED")
    });
    Object.defineProperty(WebSocket2.prototype, "CLOSED", {
      enumerable: true,
      value: readyStates.indexOf("CLOSED")
    });
    [
      "binaryType",
      "bufferedAmount",
      "extensions",
      "isPaused",
      "protocol",
      "readyState",
      "url"
    ].forEach((property) => {
      Object.defineProperty(WebSocket2.prototype, property, { enumerable: true });
    });
    ["open", "error", "close", "message"].forEach((method) => {
      Object.defineProperty(WebSocket2.prototype, `on${method}`, {
        enumerable: true,
        get() {
          for (const listener of this.listeners(method)) {
            if (listener[kForOnEventAttribute]) return listener[kListener];
          }
          return null;
        },
        set(handler) {
          for (const listener of this.listeners(method)) {
            if (listener[kForOnEventAttribute]) {
              this.removeListener(method, listener);
              break;
            }
          }
          if (typeof handler !== "function") return;
          this.addEventListener(method, handler, {
            [kForOnEventAttribute]: true
          });
        }
      });
    });
    WebSocket2.prototype.addEventListener = addEventListener;
    WebSocket2.prototype.removeEventListener = removeEventListener;
    module.exports = WebSocket2;
    function initAsClient(websocket, address2, protocols, options) {
      const opts = {
        allowSynchronousEvents: true,
        autoPong: true,
        closeTimeout: CLOSE_TIMEOUT,
        protocolVersion: protocolVersions[1],
        maxBufferedChunks: 256 * 1024,
        maxFragments: 16 * 1024,
        maxPayload: 100 * 1024 * 1024,
        maxPendingAutoPongs: 60,
        skipUTF8Validation: false,
        perMessageDeflate: true,
        followRedirects: false,
        maxRedirects: 10,
        ...options,
        socketPath: void 0,
        hostname: void 0,
        protocol: void 0,
        protocols: void 0,
        timeout: void 0,
        method: "GET",
        host: void 0,
        path: void 0,
        port: void 0
      };
      if (!protocolVersions.includes(opts.protocolVersion)) {
        throw new RangeError(
          `Unsupported protocol version: ${opts.protocolVersion} (supported versions: ${protocolVersions.join(", ")})`
        );
      }
      let parsedUrl;
      if (address2 instanceof URL2) {
        parsedUrl = address2;
      } else {
        try {
          parsedUrl = new URL2(address2);
        } catch {
          throw new SyntaxError(`Invalid URL: ${address2}`);
        }
      }
      if (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") {
        parsedUrl = new URL2(parsedUrl);
        parsedUrl.protocol = parsedUrl.protocol === "http:" ? "ws:" : "wss:";
      }
      websocket._url = parsedUrl.href;
      const isSecure = parsedUrl.protocol === "wss:";
      const isIpcUrl = parsedUrl.protocol === "ws+unix:";
      let invalidUrlMessage;
      if (parsedUrl.protocol !== "ws:" && !isSecure && !isIpcUrl) {
        invalidUrlMessage = `The URL's protocol must be one of "ws:", "wss:", "http:", "https:", or "ws+unix:"`;
      } else if (isIpcUrl && !parsedUrl.pathname) {
        invalidUrlMessage = "The URL's pathname is empty";
      } else if (parsedUrl.hash) {
        invalidUrlMessage = "The URL contains a fragment identifier";
      }
      if (invalidUrlMessage) {
        const err = new SyntaxError(invalidUrlMessage);
        if (websocket._redirects === 0) {
          throw err;
        } else {
          emitErrorAndClose(websocket, err);
          return;
        }
      }
      const defaultPort = isSecure ? 443 : 80;
      const key = randomBytes(16).toString("base64");
      const request = isSecure ? https.request : http2.request;
      const protocolSet = /* @__PURE__ */ new Set();
      let perMessageDeflate;
      opts.createConnection = opts.createConnection || (isSecure ? tlsConnect : netConnect);
      opts.defaultPort = opts.defaultPort || defaultPort;
      opts.port = parsedUrl.port || defaultPort;
      opts.host = parsedUrl.hostname.startsWith("[") ? parsedUrl.hostname.slice(1, -1) : parsedUrl.hostname;
      opts.headers = {
        ...opts.headers,
        "Sec-WebSocket-Version": opts.protocolVersion,
        "Sec-WebSocket-Key": key,
        Connection: "Upgrade",
        Upgrade: "websocket"
      };
      opts.path = parsedUrl.pathname + parsedUrl.search;
      opts.timeout = opts.handshakeTimeout;
      if (opts.perMessageDeflate) {
        perMessageDeflate = new PerMessageDeflate2({
          ...opts.perMessageDeflate,
          isServer: false,
          maxPayload: opts.maxPayload
        });
        opts.headers["Sec-WebSocket-Extensions"] = format({
          [PerMessageDeflate2.extensionName]: perMessageDeflate.offer()
        });
      }
      if (protocols.length) {
        for (const protocol of protocols) {
          if (typeof protocol !== "string" || !subprotocolRegex.test(protocol) || protocolSet.has(protocol)) {
            throw new SyntaxError(
              "An invalid or duplicated subprotocol was specified"
            );
          }
          protocolSet.add(protocol);
        }
        opts.headers["Sec-WebSocket-Protocol"] = protocols.join(",");
      }
      if (opts.origin) {
        if (opts.protocolVersion < 13) {
          opts.headers["Sec-WebSocket-Origin"] = opts.origin;
        } else {
          opts.headers.Origin = opts.origin;
        }
      }
      if (parsedUrl.username || parsedUrl.password) {
        const username = querystring.unescape(parsedUrl.username);
        const password = querystring.unescape(parsedUrl.password);
        opts.auth = `${username}:${password}`;
      }
      if (isIpcUrl) {
        const i = opts.path.indexOf(":");
        if (i === -1) {
          opts.socketPath = opts.path;
          opts.path = "";
        } else {
          opts.socketPath = opts.path.slice(0, i);
          opts.path = opts.path.slice(i + 1);
        }
      }
      let req;
      if (opts.followRedirects) {
        if (websocket._redirects === 0) {
          websocket._originalIpc = isIpcUrl;
          websocket._originalSecure = isSecure;
          websocket._originalHostOrSocketPath = isIpcUrl ? opts.socketPath : parsedUrl.host;
          const headers = options && options.headers;
          options = { ...options, headers: {} };
          if (headers) {
            for (const [key2, value] of Object.entries(headers)) {
              options.headers[key2.toLowerCase()] = value;
            }
          }
        } else if (websocket.listenerCount("redirect") === 0) {
          const isSameHost = isIpcUrl ? websocket._originalIpc ? opts.socketPath === websocket._originalHostOrSocketPath : false : websocket._originalIpc ? false : parsedUrl.host === websocket._originalHostOrSocketPath;
          if (!isSameHost || websocket._originalSecure && !isSecure) {
            delete opts.headers.authorization;
            delete opts.headers.cookie;
            if (!isSameHost) delete opts.headers.host;
            opts.auth = void 0;
          }
        }
        if (opts.auth && !options.headers.authorization) {
          options.headers.authorization = "Basic " + Buffer.from(opts.auth).toString("base64");
        }
        try {
          req = websocket._req = request(opts);
        } catch (err) {
          if (websocket._redirects === 0) throw err;
          emitErrorAndClose(websocket, err);
          return;
        }
        if (websocket._redirects) {
          websocket.emit("redirect", websocket.url, req);
        }
      } else {
        req = websocket._req = request(opts);
      }
      if (opts.timeout) {
        req.on("timeout", () => {
          abortHandshake(websocket, req, "Opening handshake has timed out");
        });
      }
      req.on("error", (err) => {
        if (req === null || req[kAborted]) return;
        req = websocket._req = null;
        emitErrorAndClose(websocket, err);
      });
      req.on("information", (info) => {
        if (req[kAborted]) return;
        abortHandshake(
          websocket,
          req,
          `Unexpected server response: ${info.statusCode}`
        );
      });
      req.on("response", (res) => {
        if (req[kAborted]) return;
        const location = res.headers.location;
        const statusCode = res.statusCode;
        if (location && opts.followRedirects && statusCode >= 300 && statusCode < 400) {
          if (++websocket._redirects > opts.maxRedirects) {
            abortHandshake(websocket, req, "Maximum redirects exceeded");
            return;
          }
          req.abort();
          let addr;
          try {
            addr = new URL2(location, address2);
          } catch (e) {
            const err = new SyntaxError(`Invalid URL: ${location}`);
            emitErrorAndClose(websocket, err);
            return;
          }
          initAsClient(websocket, addr, protocols, options);
        } else if (!websocket.emit("unexpected-response", req, res)) {
          abortHandshake(
            websocket,
            req,
            `Unexpected server response: ${res.statusCode}`
          );
        }
      });
      req.on("upgrade", (res, socket, head) => {
        if (req[kAborted]) return;
        websocket.emit("upgrade", res);
        if (websocket.readyState !== WebSocket2.CONNECTING) return;
        req = websocket._req = null;
        const upgrade = res.headers.upgrade;
        if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
          abortHandshake(websocket, socket, "Invalid Upgrade header");
          return;
        }
        const digest = createHash("sha1").update(key + GUID).digest("base64");
        if (res.headers["sec-websocket-accept"] !== digest) {
          abortHandshake(websocket, socket, "Invalid Sec-WebSocket-Accept header");
          return;
        }
        const serverProt = res.headers["sec-websocket-protocol"];
        let protError;
        if (serverProt !== void 0) {
          if (!protocolSet.size) {
            protError = "Server sent a subprotocol but none was requested";
          } else if (!protocolSet.has(serverProt)) {
            protError = "Server sent an invalid subprotocol";
          }
        } else if (protocolSet.size) {
          protError = "Server sent no subprotocol";
        }
        if (protError) {
          abortHandshake(websocket, socket, protError);
          return;
        }
        if (serverProt) websocket._protocol = serverProt;
        const secWebSocketExtensions = res.headers["sec-websocket-extensions"];
        if (secWebSocketExtensions !== void 0) {
          if (!perMessageDeflate) {
            const message = "Server sent a Sec-WebSocket-Extensions header but no extension was requested";
            abortHandshake(websocket, socket, message);
            return;
          }
          let extensions;
          try {
            extensions = parse(secWebSocketExtensions);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Extensions header";
            abortHandshake(websocket, socket, message);
            return;
          }
          const extensionNames = Object.keys(extensions);
          if (extensionNames.length !== 1 || extensionNames[0] !== PerMessageDeflate2.extensionName) {
            const message = "Server indicated an extension that was not requested";
            abortHandshake(websocket, socket, message);
            return;
          }
          try {
            perMessageDeflate.accept(extensions[PerMessageDeflate2.extensionName]);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Extensions header";
            abortHandshake(websocket, socket, message);
            return;
          }
          websocket._extensions[PerMessageDeflate2.extensionName] = perMessageDeflate;
        }
        websocket.setSocket(socket, head, {
          allowSynchronousEvents: opts.allowSynchronousEvents,
          generateMask: opts.generateMask,
          maxBufferedChunks: opts.maxBufferedChunks,
          maxFragments: opts.maxFragments,
          maxPayload: opts.maxPayload,
          skipUTF8Validation: opts.skipUTF8Validation
        });
      });
      if (opts.finishRequest) {
        opts.finishRequest(req, websocket);
      } else {
        req.end();
      }
      return opts;
    }
    function emitErrorAndClose(websocket, err) {
      websocket._readyState = WebSocket2.CLOSING;
      websocket._errorEmitted = true;
      websocket.emit("error", err);
      websocket.emitClose();
    }
    function netConnect(options) {
      options.path = options.socketPath;
      return net.connect(options);
    }
    function tlsConnect(options) {
      options.path = void 0;
      if (!options.servername && options.servername !== "") {
        options.servername = net.isIP(options.host) ? "" : options.host;
      }
      return tls.connect(options);
    }
    function abortHandshake(websocket, stream, message) {
      websocket._readyState = WebSocket2.CLOSING;
      const err = new Error(message);
      Error.captureStackTrace(err, abortHandshake);
      if (stream.setHeader) {
        stream[kAborted] = true;
        stream.abort();
        if (stream.socket && !stream.socket.destroyed) {
          stream.socket.destroy();
        }
        process.nextTick(emitErrorAndClose, websocket, err);
      } else {
        stream.destroy(err);
        stream.once("error", websocket.emit.bind(websocket, "error"));
        stream.once("close", websocket.emitClose.bind(websocket));
      }
    }
    function sendAfterClose(websocket, data, cb) {
      if (data) {
        const length = isBlob(data) ? data.size : toBuffer(data).length;
        if (websocket._socket) websocket._sender._bufferedBytes += length;
        else websocket._bufferedAmount += length;
      }
      if (cb) {
        const err = new Error(
          `WebSocket is not open: readyState ${websocket.readyState} (${readyStates[websocket.readyState]})`
        );
        process.nextTick(cb, err);
      }
    }
    function receiverOnConclude(code, reason) {
      const websocket = this[kWebSocket];
      websocket._closeFrameReceived = true;
      websocket._closeCode = code;
      if (reason.length === 0) {
        websocket._closeMessage = EMPTY_BUFFER;
      } else {
        websocket._closeMessage = Buffer.allocUnsafeSlow(reason.length);
        websocket._closeMessage.set(reason);
      }
      if (websocket._socket[kWebSocket] === void 0) return;
      websocket._socket.removeListener("data", socketOnData);
      process.nextTick(resume, websocket._socket);
      if (code === 1005) websocket.close();
      else websocket.close(code, reason);
    }
    function receiverOnDrain() {
      const websocket = this[kWebSocket];
      if (!websocket.isPaused) websocket._socket.resume();
    }
    function receiverOnError(err) {
      const websocket = this[kWebSocket];
      if (websocket._socket[kWebSocket] !== void 0) {
        websocket._socket.removeListener("data", socketOnData);
        process.nextTick(resume, websocket._socket);
        websocket.close(err[kStatusCode]);
      }
      if (!websocket._errorEmitted) {
        websocket._errorEmitted = true;
        websocket.emit("error", err);
      }
    }
    function receiverOnFinish() {
      this[kWebSocket].emitClose();
    }
    function receiverOnMessage(data, isBinary) {
      this[kWebSocket].emit("message", data, isBinary);
    }
    function receiverOnPing(data) {
      const websocket = this[kWebSocket];
      if (websocket._autoPong && websocket.readyState === WebSocket2.OPEN) {
        if (websocket._maxPendingAutoPongs > 0 && websocket._pendingAutoPongs >= websocket._maxPendingAutoPongs) {
          websocket.terminate();
        } else {
          websocket._pendingAutoPongs++;
          websocket.pong(data, !this._isServer, websocket._autoPongComplete);
        }
      }
      websocket.emit("ping", data);
    }
    function autoPongComplete(websocket) {
      websocket._pendingAutoPongs--;
    }
    function receiverOnPong(data) {
      this[kWebSocket].emit("pong", data);
    }
    function resume(stream) {
      stream.resume();
    }
    function senderOnError(err) {
      const websocket = this[kWebSocket];
      if (websocket.readyState === WebSocket2.CLOSED) return;
      if (websocket.readyState === WebSocket2.OPEN) {
        websocket._readyState = WebSocket2.CLOSING;
        setCloseTimer(websocket);
      }
      this._socket.end();
      if (!websocket._errorEmitted) {
        websocket._errorEmitted = true;
        websocket.emit("error", err);
      }
    }
    function setCloseTimer(websocket) {
      websocket._closeTimer = setTimeout(
        websocket._socket.destroy.bind(websocket._socket),
        websocket._closeTimeout
      );
    }
    function socketOnClose() {
      const websocket = this[kWebSocket];
      this.removeListener("close", socketOnClose);
      this.removeListener("data", socketOnData);
      this.removeListener("end", socketOnEnd);
      websocket._readyState = WebSocket2.CLOSING;
      if (!this._readableState.endEmitted && !websocket._closeFrameReceived && !websocket._receiver._writableState.errorEmitted && this._readableState.length !== 0) {
        const chunk = this.read(this._readableState.length);
        websocket._receiver.write(chunk);
      }
      websocket._receiver.end();
      this[kWebSocket] = void 0;
      clearTimeout(websocket._closeTimer);
      if (websocket._receiver._writableState.finished || websocket._receiver._writableState.errorEmitted) {
        websocket.emitClose();
      } else {
        websocket._receiver.on("error", receiverOnFinish);
        websocket._receiver.on("finish", receiverOnFinish);
      }
    }
    function socketOnData(chunk) {
      if (!this[kWebSocket]._receiver.write(chunk)) {
        this.pause();
      }
    }
    function socketOnEnd() {
      const websocket = this[kWebSocket];
      websocket._readyState = WebSocket2.CLOSING;
      websocket._receiver.end();
      this.end();
    }
    function socketOnError() {
      const websocket = this[kWebSocket];
      this.removeListener("error", socketOnError);
      this.on("error", NOOP);
      if (websocket) {
        websocket._readyState = WebSocket2.CLOSING;
        this.destroy();
      }
    }
  }
});

// node_modules/ws/lib/stream.js
var require_stream = __commonJS({
  "node_modules/ws/lib/stream.js"(exports, module) {
    "use strict";
    var WebSocket2 = require_websocket();
    var { Duplex } = __require("stream");
    function emitClose(stream) {
      stream.emit("close");
    }
    function duplexOnEnd() {
      if (!this.destroyed && this._writableState.finished) {
        this.destroy();
      }
    }
    function duplexOnError(err) {
      this.removeListener("error", duplexOnError);
      this.destroy();
      if (this.listenerCount("error") === 0) {
        this.emit("error", err);
      }
    }
    function createWebSocketStream2(ws, options) {
      let terminateOnDestroy = true;
      const duplex = new Duplex({
        ...options,
        autoDestroy: false,
        emitClose: false,
        objectMode: false,
        writableObjectMode: false
      });
      ws.on("message", function message(msg, isBinary) {
        const data = !isBinary && duplex._readableState.objectMode ? msg.toString() : msg;
        if (!duplex.push(data)) ws.pause();
      });
      ws.once("error", function error(err) {
        if (duplex.destroyed) return;
        terminateOnDestroy = false;
        duplex.destroy(err);
      });
      ws.once("close", function close() {
        if (duplex.destroyed) return;
        duplex.push(null);
      });
      duplex._destroy = function(err, callback) {
        if (ws.readyState === ws.CLOSED) {
          callback(err);
          process.nextTick(emitClose, duplex);
          return;
        }
        let called = false;
        ws.once("error", function error(err2) {
          called = true;
          callback(err2);
        });
        ws.once("close", function close() {
          if (!called) callback(err);
          process.nextTick(emitClose, duplex);
        });
        if (terminateOnDestroy) ws.terminate();
      };
      duplex._final = function(callback) {
        if (ws.readyState === ws.CONNECTING) {
          ws.once("open", function open2() {
            duplex._final(callback);
          });
          return;
        }
        if (ws._socket === null) return;
        if (ws._socket._writableState.finished) {
          callback();
          if (duplex._readableState.endEmitted) duplex.destroy();
        } else {
          ws._socket.once("finish", function finish() {
            callback();
          });
          ws.close();
        }
      };
      duplex._read = function() {
        if (ws.isPaused) ws.resume();
      };
      duplex._write = function(chunk, encoding, callback) {
        if (ws.readyState === ws.CONNECTING) {
          ws.once("open", function open2() {
            duplex._write(chunk, encoding, callback);
          });
          return;
        }
        ws.send(chunk, callback);
      };
      duplex.on("end", duplexOnEnd);
      duplex.on("error", duplexOnError);
      return duplex;
    }
    module.exports = createWebSocketStream2;
  }
});

// node_modules/ws/lib/subprotocol.js
var require_subprotocol = __commonJS({
  "node_modules/ws/lib/subprotocol.js"(exports, module) {
    "use strict";
    var { tokenChars } = require_validation();
    function parse(header) {
      const protocols = /* @__PURE__ */ new Set();
      let start = -1;
      let end = -1;
      let i = 0;
      for (i; i < header.length; i++) {
        const code = header.charCodeAt(i);
        if (end === -1 && tokenChars[code] === 1) {
          if (start === -1) start = i;
        } else if (i !== 0 && (code === 32 || code === 9)) {
          if (end === -1 && start !== -1) end = i;
        } else if (code === 44) {
          if (start === -1) {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
          if (end === -1) end = i;
          const protocol2 = header.slice(start, end);
          if (protocols.has(protocol2)) {
            throw new SyntaxError(`The "${protocol2}" subprotocol is duplicated`);
          }
          protocols.add(protocol2);
          start = end = -1;
        } else {
          throw new SyntaxError(`Unexpected character at index ${i}`);
        }
      }
      if (start === -1 || end !== -1) {
        throw new SyntaxError("Unexpected end of input");
      }
      const protocol = header.slice(start, i);
      if (protocols.has(protocol)) {
        throw new SyntaxError(`The "${protocol}" subprotocol is duplicated`);
      }
      protocols.add(protocol);
      return protocols;
    }
    module.exports = { parse };
  }
});

// node_modules/ws/lib/websocket-server.js
var require_websocket_server = __commonJS({
  "node_modules/ws/lib/websocket-server.js"(exports, module) {
    "use strict";
    var EventEmitter = __require("events");
    var http2 = __require("http");
    var { Duplex } = __require("stream");
    var { createHash } = __require("crypto");
    var extension2 = require_extension();
    var PerMessageDeflate2 = require_permessage_deflate();
    var subprotocol2 = require_subprotocol();
    var WebSocket2 = require_websocket();
    var { CLOSE_TIMEOUT, GUID, kWebSocket } = require_constants();
    var keyRegex = /^[+/0-9A-Za-z]{22}==$/;
    var RUNNING = 0;
    var CLOSING = 1;
    var CLOSED = 2;
    var WebSocketServer2 = class extends EventEmitter {
      /**
       * Create a `WebSocketServer` instance.
       *
       * @param {Object} options Configuration options
       * @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {Boolean} [options.autoPong=true] Specifies whether or not to
       *     automatically send a pong in response to a ping
       * @param {Number} [options.backlog=511] The maximum length of the queue of
       *     pending connections
       * @param {Boolean} [options.clientTracking=true] Specifies whether or not to
       *     track clients
       * @param {Number} [options.closeTimeout=30000] Duration in milliseconds to
       *     wait for the closing handshake to finish after `websocket.close()` is
       *     called
       * @param {Function} [options.handleProtocols] A hook to handle protocols
       * @param {String} [options.host] The hostname where to bind the server
       * @param {Number} [options.maxBufferedChunks=262144] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=16384] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=104857600] The maximum allowed message
       *     size
       * @param {Number} [options.maxPendingAutoPongs=60] The maximum number of
       *     pending automatic pongs
       * @param {Boolean} [options.noServer=false] Enable no server mode
       * @param {String} [options.path] Accept only connections matching this path
       * @param {(Boolean|Object)} [options.perMessageDeflate=false] Enable/disable
       *     permessage-deflate
       * @param {Number} [options.port] The port where to bind the server
       * @param {(http.Server|https.Server)} [options.server] A pre-created HTTP/S
       *     server to use
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       * @param {Function} [options.verifyClient] A hook to reject connections
       * @param {Function} [options.WebSocket=WebSocket] Specifies the `WebSocket`
       *     class to use. It must be the `WebSocket` class or class that extends it
       * @param {Function} [callback] A listener for the `listening` event
       */
      constructor(options, callback) {
        super();
        options = {
          allowSynchronousEvents: true,
          autoPong: true,
          maxBufferedChunks: 256 * 1024,
          maxFragments: 16 * 1024,
          maxPayload: 100 * 1024 * 1024,
          maxPendingAutoPongs: 60,
          skipUTF8Validation: false,
          perMessageDeflate: false,
          handleProtocols: null,
          clientTracking: true,
          closeTimeout: CLOSE_TIMEOUT,
          verifyClient: null,
          noServer: false,
          backlog: null,
          // use default (511 as implemented in net.js)
          server: null,
          host: null,
          path: null,
          port: null,
          WebSocket: WebSocket2,
          ...options
        };
        if (options.port == null && !options.server && !options.noServer || options.port != null && (options.server || options.noServer) || options.server && options.noServer) {
          throw new TypeError(
            'One and only one of the "port", "server", or "noServer" options must be specified'
          );
        }
        if (options.port != null) {
          this._server = http2.createServer((req, res) => {
            const body = http2.STATUS_CODES[426];
            res.writeHead(426, {
              Connection: "Upgrade",
              "Content-Length": body.length,
              "Content-Type": "text/plain",
              Upgrade: "websocket"
            });
            res.end(body);
          });
          this._server.listen(
            options.port,
            options.host,
            options.backlog,
            callback
          );
        } else if (options.server) {
          this._server = options.server;
        }
        if (this._server) {
          const emitConnection = this.emit.bind(this, "connection");
          this._removeListeners = addListeners(this._server, {
            listening: this.emit.bind(this, "listening"),
            error: this.emit.bind(this, "error"),
            upgrade: (req, socket, head) => {
              this.handleUpgrade(req, socket, head, emitConnection);
            }
          });
        }
        if (options.perMessageDeflate === true) options.perMessageDeflate = {};
        if (options.clientTracking) {
          this.clients = /* @__PURE__ */ new Set();
          this._shouldEmitClose = false;
        }
        this.options = options;
        this._state = RUNNING;
      }
      /**
       * Returns the bound address, the address family name, and port of the server
       * as reported by the operating system if listening on an IP socket.
       * If the server is listening on a pipe or UNIX domain socket, the name is
       * returned as a string.
       *
       * @return {(Object|String|null)} The address of the server
       * @public
       */
      address() {
        if (this.options.noServer) {
          throw new Error('The server is operating in "noServer" mode');
        }
        if (!this._server) return null;
        return this._server.address();
      }
      /**
       * Stop the server from accepting new connections and emit the `'close'` event
       * when all existing connections are closed.
       *
       * @param {Function} [cb] A one-time listener for the `'close'` event
       * @public
       */
      close(cb) {
        if (this._state === CLOSED) {
          if (cb) {
            this.once("close", () => {
              cb(new Error("The server is not running"));
            });
          }
          process.nextTick(emitClose, this);
          return;
        }
        if (cb) this.once("close", cb);
        if (this._state === CLOSING) return;
        this._state = CLOSING;
        if (this.options.noServer || this.options.server) {
          if (this._server) {
            this._removeListeners();
            this._removeListeners = this._server = null;
          }
          if (this.clients) {
            if (!this.clients.size) {
              process.nextTick(emitClose, this);
            } else {
              this._shouldEmitClose = true;
            }
          } else {
            process.nextTick(emitClose, this);
          }
        } else {
          const server2 = this._server;
          this._removeListeners();
          this._removeListeners = this._server = null;
          server2.close(() => {
            emitClose(this);
          });
        }
      }
      /**
       * See if a given request should be handled by this server instance.
       *
       * @param {http.IncomingMessage} req Request object to inspect
       * @return {Boolean} `true` if the request is valid, else `false`
       * @public
       */
      shouldHandle(req) {
        if (this.options.path) {
          const index = req.url.indexOf("?");
          const pathname = index !== -1 ? req.url.slice(0, index) : req.url;
          if (pathname !== this.options.path) return false;
        }
        return true;
      }
      /**
       * Handle a HTTP Upgrade request.
       *
       * @param {http.IncomingMessage} req The request object
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Function} cb Callback
       * @public
       */
      handleUpgrade(req, socket, head, cb) {
        socket.on("error", socketOnError);
        const key = req.headers["sec-websocket-key"];
        const upgrade = req.headers.upgrade;
        const version = req.headers["sec-websocket-version"];
        if (req.method !== "GET") {
          const message = "Invalid HTTP method";
          abortHandshakeOrEmitwsClientError(this, req, socket, 405, message, {
            Allow: "GET"
          });
          return;
        }
        if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
          const message = "Invalid Upgrade header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
          return;
        }
        if (key === void 0 || !keyRegex.test(key)) {
          const message = "Missing or invalid Sec-WebSocket-Key header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
          return;
        }
        if (version !== "13" && version !== "8") {
          const message = "Missing or invalid Sec-WebSocket-Version header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message, {
            "Sec-WebSocket-Version": "13, 8"
          });
          return;
        }
        if (!this.shouldHandle(req)) {
          abortHandshake(socket, 400);
          return;
        }
        const secWebSocketProtocol = req.headers["sec-websocket-protocol"];
        let protocols = /* @__PURE__ */ new Set();
        if (secWebSocketProtocol !== void 0) {
          try {
            protocols = subprotocol2.parse(secWebSocketProtocol);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Protocol header";
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
            return;
          }
        }
        const secWebSocketExtensions = req.headers["sec-websocket-extensions"];
        const extensions = {};
        if (this.options.perMessageDeflate && secWebSocketExtensions !== void 0) {
          const perMessageDeflate = new PerMessageDeflate2({
            ...this.options.perMessageDeflate,
            isServer: true,
            maxPayload: this.options.maxPayload
          });
          try {
            const offers = extension2.parse(secWebSocketExtensions);
            if (offers[PerMessageDeflate2.extensionName]) {
              perMessageDeflate.accept(offers[PerMessageDeflate2.extensionName]);
              extensions[PerMessageDeflate2.extensionName] = perMessageDeflate;
            }
          } catch (err) {
            const message = "Invalid or unacceptable Sec-WebSocket-Extensions header";
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
            return;
          }
        }
        if (this.options.verifyClient) {
          const info = {
            origin: req.headers[`${version === "8" ? "sec-websocket-origin" : "origin"}`],
            secure: !!(req.socket.authorized || req.socket.encrypted),
            req
          };
          if (this.options.verifyClient.length === 2) {
            this.options.verifyClient(info, (verified, code, message, headers) => {
              if (!verified) {
                return abortHandshake(socket, code || 401, message, headers);
              }
              this.completeUpgrade(
                extensions,
                key,
                protocols,
                req,
                socket,
                head,
                cb
              );
            });
            return;
          }
          if (!this.options.verifyClient(info)) return abortHandshake(socket, 401);
        }
        this.completeUpgrade(extensions, key, protocols, req, socket, head, cb);
      }
      /**
       * Upgrade the connection to WebSocket.
       *
       * @param {Object} extensions The accepted extensions
       * @param {String} key The value of the `Sec-WebSocket-Key` header
       * @param {Set} protocols The subprotocols
       * @param {http.IncomingMessage} req The request object
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Function} cb Callback
       * @throws {Error} If called more than once with the same socket
       * @private
       */
      completeUpgrade(extensions, key, protocols, req, socket, head, cb) {
        if (!socket.readable || !socket.writable) return socket.destroy();
        if (socket[kWebSocket]) {
          throw new Error(
            "server.handleUpgrade() was called more than once with the same socket, possibly due to a misconfiguration"
          );
        }
        if (this._state > RUNNING) return abortHandshake(socket, 503);
        const digest = createHash("sha1").update(key + GUID).digest("base64");
        const headers = [
          "HTTP/1.1 101 Switching Protocols",
          "Upgrade: websocket",
          "Connection: Upgrade",
          `Sec-WebSocket-Accept: ${digest}`
        ];
        const ws = new this.options.WebSocket(null, void 0, this.options);
        if (protocols.size) {
          const protocol = this.options.handleProtocols ? this.options.handleProtocols(protocols, req) : protocols.values().next().value;
          if (protocol) {
            headers.push(`Sec-WebSocket-Protocol: ${protocol}`);
            ws._protocol = protocol;
          }
        }
        if (extensions[PerMessageDeflate2.extensionName]) {
          const params = extensions[PerMessageDeflate2.extensionName].params;
          const value = extension2.format({
            [PerMessageDeflate2.extensionName]: [params]
          });
          headers.push(`Sec-WebSocket-Extensions: ${value}`);
          ws._extensions = extensions;
        }
        this.emit("headers", headers, req);
        socket.write(headers.concat("\r\n").join("\r\n"));
        socket.removeListener("error", socketOnError);
        ws.setSocket(socket, head, {
          allowSynchronousEvents: this.options.allowSynchronousEvents,
          maxBufferedChunks: this.options.maxBufferedChunks,
          maxFragments: this.options.maxFragments,
          maxPayload: this.options.maxPayload,
          skipUTF8Validation: this.options.skipUTF8Validation
        });
        if (this.clients) {
          this.clients.add(ws);
          ws.on("close", () => {
            this.clients.delete(ws);
            if (this._shouldEmitClose && !this.clients.size) {
              process.nextTick(emitClose, this);
            }
          });
        }
        cb(ws, req);
      }
    };
    module.exports = WebSocketServer2;
    function addListeners(server2, map) {
      for (const event of Object.keys(map)) server2.on(event, map[event]);
      return function removeListeners() {
        for (const event of Object.keys(map)) {
          server2.removeListener(event, map[event]);
        }
      };
    }
    function emitClose(server2) {
      server2._state = CLOSED;
      server2.emit("close");
    }
    function socketOnError() {
      this.destroy();
    }
    function abortHandshake(socket, code, message, headers) {
      message = message || http2.STATUS_CODES[code];
      headers = {
        Connection: "close",
        "Content-Type": "text/html",
        "Content-Length": Buffer.byteLength(message),
        ...headers
      };
      socket.once("finish", socket.destroy);
      socket.end(
        `HTTP/1.1 ${code} ${http2.STATUS_CODES[code]}\r
` + Object.keys(headers).map((h) => `${h}: ${headers[h]}`).join("\r\n") + "\r\n\r\n" + message
      );
    }
    function abortHandshakeOrEmitwsClientError(server2, req, socket, code, message, headers) {
      if (server2.listenerCount("wsClientError")) {
        const err = new Error(message);
        Error.captureStackTrace(err, abortHandshakeOrEmitwsClientError);
        server2.emit("wsClientError", err, socket, req);
      } else {
        abortHandshake(socket, code, message, headers);
      }
    }
  }
});

// data/games.json
var games_default;
var init_games = __esm({
  "data/games.json"() {
    games_default = [
      {
        id: "santa-balik-kampung",
        name: "Santa Balik Kampung",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u56DE\u4E61",
        type: "mash",
        icon: "\u{1F6F7}",
        tagline: "Everybody is on the highway, including Santa",
        rules: [
          "Tap your phone as fast as you can",
          "Beat the jam all the way home",
          "First sleigh to reach kampung wins"
        ],
        minPlayers: 2,
        tags: [
          "competitive",
          "seated",
          "family",
          "local"
        ],
        options: {
          seconds: 20,
          gesture: "tap",
          runner: "\u{1F6F7}"
        },
        content: [],
        taglineZh: "\u5927\u5BB6\u90FD\u5728\u9AD8\u901F\u516C\u8DEF\u4E0A\uFF0C\u5723\u8BDE\u8001\u4EBA\u4E5F\u662F",
        rulesZh: [
          "\u7528\u6700\u5FEB\u7684\u901F\u5EA6\u70B9\u624B\u673A",
          "\u51B2\u51FA\u585E\u8F66\uFF0C\u8D76\u56DE\u5BB6",
          "\u7B2C\u4E00\u67B6\u5230\u7518\u699C\u7684\u96EA\u6A47\u8D62"
        ],
        minutes: 1,
        ready: true,
        cat: "race"
      },
      {
        id: "which-one-lah",
        name: "Which One, Santa?",
        nameZh: "\u5723\u8BDE\u4E8C\u9009\u4E00",
        type: "vote",
        icon: "\u{1F914}",
        tagline: "Santa cannot decide, so you decide for him",
        rules: [
          "Two choices appear on the TV",
          "Pick what you think most will pick",
          "Score by matching the crowd"
        ],
        minPlayers: 3,
        tags: [
          "easy",
          "calm",
          "seated",
          "local"
        ],
        options: {
          rounds: 7,
          seconds: 10,
          of: "options",
          win: "majority"
        },
        content: [
          {
            q: "Roti canai or nasi lemak?\n\u5370\u5EA6\u714E\u997C\u8FD8\u662F\u6930\u6D46\u996D\uFF1F",
            options: [
              "Roti canai\n\u5370\u5EA6\u714E\u997C",
              "Nasi lemak\n\u6930\u6D46\u996D"
            ]
          },
          {
            q: "Durian: love it or run away?\n\u69B4\u83B2\uFF1A\u7231\u5403\u8FD8\u662F\u5FEB\u8DD1\uFF1F",
            options: [
              "Love it\n\u7231\u5403",
              "Run away\n\u5FEB\u8DD1"
            ]
          },
          {
            q: "Steamboat or BBQ for Christmas dinner?\n\u5723\u8BDE\u5927\u9910\u5403\u706B\u9505\u8FD8\u662F\u70E7\u70E4\uFF1F",
            options: [
              "Steamboat\n\u706B\u9505",
              "BBQ\n\u70E7\u70E4"
            ]
          },
          {
            q: "Gift or ang pow?\n\u793C\u7269\u8FD8\u662F\u7EA2\u5305\uFF1F",
            options: [
              "Gift\n\u793C\u7269",
              "Ang pow\n\u7EA2\u5305"
            ]
          },
          {
            q: "Penang food or Ipoh food?\n\u69DF\u57CE\u7F8E\u98DF\u8FD8\u662F\u6021\u4FDD\u7F8E\u98DF\uFF1F",
            options: [
              "Penang\n\u69DF\u57CE",
              "Ipoh\n\u6021\u4FDD"
            ]
          },
          {
            q: "Kopi or teh?\n\u5496\u5561\u8FD8\u662F\u8336\uFF1F",
            options: [
              "Kopi\n\u5496\u5561",
              "Teh\n\u8336"
            ]
          },
          {
            q: "Mall with air-con or beach with sunburn?\n\u53BB\u5546\u573A\u5439\u51B7\u6C14\u8FD8\u662F\u53BB\u6D77\u8FB9\u6652\u592A\u9633\uFF1F",
            options: [
              "Mall\n\u5546\u573A",
              "Beach\n\u6D77\u8FB9"
            ]
          },
          {
            q: "Wet curry mee or dry curry mee?\n\u5496\u55B1\u9762\u8981\u6C64\u7684\u8FD8\u662F\u5E72\u7684\uFF1F",
            options: [
              "Wet\n\u6C64",
              "Dry\n\u5E72"
            ]
          },
          {
            q: "Christmas songs or CNY songs in the mall?\n\u5546\u573A\u8981\u64AD\u5723\u8BDE\u6B4C\u8FD8\u662F\u65B0\u5E74\u6B4C\uFF1F",
            options: [
              "Christmas\n\u5723\u8BDE\u6B4C",
              "CNY\n\u65B0\u5E74\u6B4C"
            ]
          },
          {
            q: "Tapau or eat there?\n\u6253\u5305\u8FD8\u662F\u5728\u5E97\u91CC\u5403\uFF1F",
            options: [
              "Tapau\n\u6253\u5305",
              "Eat there\n\u5728\u5E97\u91CC\u5403"
            ]
          },
          {
            q: "Midnight mamak or straight home to sleep?\n\u534A\u591C\u53BB\u561B\u561B\u6863\u8FD8\u662F\u76F4\u63A5\u56DE\u5BB6\u7761\uFF1F",
            options: [
              "Mamak\n\u561B\u561B\u6863",
              "Sleep\n\u7761\u89C9"
            ]
          },
          {
            q: "Chilli sauce or tomato sauce?\n\u8FA3\u6912\u9171\u8FD8\u662F\u756A\u8304\u9171\uFF1F",
            options: [
              "Chilli\n\u8FA3\u6912",
              "Tomato\n\u756A\u8304"
            ]
          },
          {
            q: "Mahjong or karaoke tonight?\n\u4ECA\u665A\u6253\u9EBB\u5C06\u8FD8\u662F\u5531K?",
            options: [
              "Mahjong\n\u9EBB\u5C06",
              "Karaoke\n\u5531K"
            ]
          },
          {
            q: "Jam on the highway or jam at the mall car park?\n\u585E\u5728\u9AD8\u901F\u516C\u8DEF\u8FD8\u662F\u5546\u573A\u505C\u8F66\u573A\uFF1F",
            options: [
              "Highway\n\u9AD8\u901F\u516C\u8DEF",
              "Car park\n\u505C\u8F66\u573A"
            ]
          }
        ],
        taglineZh: "\u5723\u8BDE\u8001\u4EBA\u9009\u4E0D\u5230\uFF0C\u4F60\u5E2E\u4ED6\u9009",
        rulesZh: [
          "\u7535\u89C6\u51FA\u73B0\u4E24\u4E2A\u9009\u62E9",
          "\u9009\u4F60\u89C9\u5F97\u6700\u591A\u4EBA\u4F1A\u9009\u7684",
          "\u8DDF\u5927\u5BB6\u9009\u4E00\u6837\u5C31\u5F97\u5206"
        ],
        minutes: 3,
        ready: true,
        cat: "together"
      },
      {
        id: "santa-comes-to-malaysia",
        name: "Santa Comes to Malaysia",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u6765\u5927\u9A6C",
        type: "choice",
        icon: "\u{1F385}",
        tagline: "Can Santa survive a Malaysian quiz?",
        rules: [
          "Read it on the TV",
          "Tap your answer on the phone",
          "Faster right answers score more"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "calm",
          "seated",
          "local"
        ],
        options: {
          rounds: 7,
          seconds: 15
        },
        content: [
          {
            q: "Santa wants breakfast in Penang. Which noodle dish is the island famous for?\n\u5723\u8BDE\u8001\u4EBA\u5728\u69DF\u57CE\u5403\u65E9\u9910\u3002\u69DF\u57CE\u6700\u6709\u540D\u7684\u662F\u4EC0\u4E48\uFF1F",
            options: [
              "Pan mee\n\u677F\u9762",
              "Laksa Sarawak\n\u7802\u62C9\u8D8A\u53FB\u6C99",
              "Char kway teow\n\u7092\u7CBF\u6761",
              "Mee kolo\n\u54E5\u7F57\u9762"
            ],
            answer: 2
          },
          {
            q: "Santa visits the Petronas Twin Towers. Which city is he in?\n\u5723\u8BDE\u8001\u4EBA\u53BB\u770B\u53CC\u5CF0\u5854\u3002\u4ED6\u5728\u54EA\u4E2A\u57CE\u5E02\uFF1F",
            options: [
              "Kuala Lumpur\n\u5409\u9686\u5761",
              "Johor Bahru\n\u65B0\u5C71",
              "Putrajaya\n\u5E03\u57CE",
              "Shah Alam\n\u838E\u963F\u5357"
            ],
            answer: 0
          },
          {
            q: "Santa needs cool air and strawberries. Where does he go?\n\u5723\u8BDE\u8001\u4EBA\u60F3\u5439\u51B7\u98CE\u3001\u91C7\u8349\u8393\u3002\u4ED6\u8981\u53BB\u54EA\u91CC\uFF1F",
            options: [
              "Kota Bharu\n\u54E5\u6253\u5DF4\u9C81",
              "Klang\n\u5DF4\u751F",
              "Port Dickson\n\u6CE2\u5FB7\u7533",
              "Cameron Highlands\n\u91D1\u9A6C\u4ED1"
            ],
            answer: 3
          },
          {
            q: "Which town is famous for white coffee?\n\u54EA\u4E2A\u5730\u65B9\u7684\u767D\u5496\u5561\u6700\u6709\u540D\uFF1F",
            options: [
              "Ipoh\n\u6021\u4FDD",
              "Kuantan\n\u5173\u4E39",
              "Muar\n\u9EBB\u5761",
              "Alor Setar\n\u4E9A\u7F57\u58EB\u6253"
            ],
            answer: 0
          },
          {
            q: "What is the weather most likely to be at Christmas in Kuala Lumpur?\n\u5723\u8BDE\u8282\u7684\u5409\u9686\u5761\u5929\u6C14\u901A\u5E38\u600E\u6837\uFF1F",
            options: [
              "Light snow\n\u4E0B\u5C0F\u96EA",
              "Sandstorm\n\u6C99\u5C18\u66B4",
              "Cold and dry\n\u53C8\u51B7\u53C8\u5E72",
              "Hot, then rain\n\u5148\u70ED\u540E\u4E0B\u96E8"
            ],
            answer: 3
          },
          {
            q: "How do you say Merry Christmas in Malay?\n\u9A6C\u6765\u8BDD\u7684\u5723\u8BDE\u5FEB\u4E50\u600E\u4E48\u8BF4\uFF1F",
            options: [
              "Selamat Hari Krismas",
              "Selamat Tahun Baru",
              "Selamat Jalan",
              "Selamat Pagi"
            ],
            answer: 0
          },
          {
            q: "Santa takes the longest bridge from the mainland to an island. Which state is that island in?\n\u5723\u8BDE\u8001\u4EBA\u8FC7\u5927\u6865\uFF0C\u4ECE\u5927\u9646\u53BB\u4E00\u4E2A\u5C9B\u3002\u90A3\u4E2A\u5C9B\u662F\u54EA\u4E00\u5DDE\uFF1F",
            options: [
              "Penang\n\u69DF\u57CE",
              "Johor\n\u67D4\u4F5B",
              "Perlis\n\u73BB\u7483\u5E02",
              "Melaka\n\u9A6C\u516D\u7532"
            ],
            answer: 0
          },
          {
            q: "Which Malaysian-born star won the Best Actress Oscar in 2023?\n\u54EA\u4F4D\u5927\u9A6C\u51FA\u751F\u7684\u660E\u661F\u5728 2023 \u5E74\u62FF\u5230\u5965\u65AF\u5361\u5F71\u540E\uFF1F",
            options: [
              "Fish Leong\n\u6881\u9759\u8339",
              "Michelle Yeoh\n\u6768\u7D2B\u743C",
              "Siti Nurhaliza\n\u897F\u8482\u8BFA\u54C8\u4E3D\u838E",
              "Nicol David\n\u59AE\u67EF\u5927\u536B"
            ],
            answer: 1
          },
          {
            q: "Santa follows the smell of herbs and pork ribs to Klang. What is he eating?\n\u5723\u8BDE\u8001\u4EBA\u95FB\u5230\u836F\u6750\u548C\u6392\u9AA8\u7684\u9999\u5473\u53BB\u5230\u5DF4\u751F\u3002\u4ED6\u5728\u5403\u4EC0\u4E48\uFF1F",
            options: [
              "Cendol\n\u714E\u854A",
              "Satay\n\u6C99\u7239",
              "Laksa\n\u53FB\u6C99",
              "Bak kut teh\n\u8089\u9AA8\u8336"
            ],
            answer: 3
          },
          {
            q: "How many states are there in Malaysia?\n\u9A6C\u6765\u897F\u4E9A\u6709\u51E0\u4E2A\u5DDE\uFF1F",
            options: [
              "14",
              "13",
              "11",
              "9"
            ],
            answer: 1
          },
          {
            q: "Which reindeer has the red nose?\n\u54EA\u53EA\u9A6F\u9E7F\u6709\u7EA2\u9F3B\u5B50\uFF1F",
            options: [
              "Rudolph\n\u9C81\u9053\u592B",
              "Vixen",
              "Comet",
              "Dasher"
            ],
            answer: 0
          },
          {
            q: "Santa wants to climb the highest mountain in Malaysia. Which one?\n\u5723\u8BDE\u8001\u4EBA\u60F3\u722C\u5927\u9A6C\u6700\u9AD8\u7684\u5C71\u3002\u662F\u54EA\u4E00\u5EA7\uFF1F",
            options: [
              "Bukit Tabur",
              "Mount Ophir\n\u91D1\u5C71",
              "Penang Hill\n\u5347\u65D7\u5C71",
              "Mount Kinabalu\n\u795E\u5C71"
            ],
            answer: 3
          },
          {
            q: "Christmas in Malaysia is what kind of day?\n\u5723\u8BDE\u8282\u5728\u5927\u9A6C\u662F\u4EC0\u4E48\u65E5\u5B50\uFF1F",
            options: [
              "A half day at school\n\u5B66\u6821\u4E0A\u534A\u5929\u8BFE",
              "The first day of CNY\n\u5927\u5E74\u521D\u4E00",
              "A working day\n\u8981\u4E0A\u73ED\u7684\u65E5\u5B50",
              "A public holiday\n\u516C\u5171\u5047\u671F"
            ],
            answer: 3
          },
          {
            q: "What does Santa shout at a Chinese wedding dinner?\n\u5723\u8BDE\u8001\u4EBA\u5728\u534E\u4EBA\u5A5A\u5BB4\u4E0A\u8981\u558A\u4EC0\u4E48\uFF1F",
            options: [
              "Fore!\n\u5C0F\u5FC3\uFF01",
              "Timber!\n\u6811\u5012\u4E86\uFF01",
              "Bingo!\n\u5BBE\u679C\uFF01",
              "Yam seng!\n\u996E\u80DC\uFF01"
            ],
            answer: 3
          }
        ],
        taglineZh: "\u5723\u8BDE\u8001\u4EBA\u8FC7\u5F97\u4E86\u5927\u9A6C\u95EE\u7B54\u5417\uFF1F",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u9898\u76EE",
          "\u5728\u624B\u673A\u4E0A\u70B9\u7B54\u6848",
          "\u7B54\u5BF9\u53C8\u5FEB\uFF0C\u5206\u6570\u66F4\u9AD8"
        ],
        minutes: 3,
        ready: true,
        cat: "quiz"
      },
      {
        id: "lat-tali-lat",
        name: "Mitten Lat Tali Lat",
        nameZh: "\u624B\u5957\u624B\u5FC3\u624B\u80CC",
        type: "vote",
        icon: "\u270B",
        tagline: "Lat tali lat tali tam plom, with Christmas gloves",
        rules: [
          "Everyone chants with the TV",
          "Pick palm up or palm down",
          "The smaller side wins the round"
        ],
        minPlayers: 3,
        tags: [
          "easy",
          "calm",
          "luck",
          "seated",
          "local",
          "childhood"
        ],
        options: {
          rounds: 5,
          seconds: 8,
          of: "options",
          win: "minority"
        },
        content: [
          {
            q: "Lat tali lat tali tam plom!\n\u624B\u5FC3\u624B\u80CC\uFF0C\u5F00\u59CB\uFF01",
            options: [
              "\u{1F91A} Palm up\n\u624B\u5FC3",
              "\u270B Palm down\n\u624B\u80CC"
            ]
          },
          {
            q: "Again! Lat tali lat tali tam plom!\n\u518D\u6765\u4E00\u6B21\uFF01\u624B\u5FC3\u624B\u80CC\uFF01",
            options: [
              "\u{1F91A} Palm up\n\u624B\u5FC3",
              "\u270B Palm down\n\u624B\u80CC"
            ]
          },
          {
            q: "Faster! Lat tali lat!\n\u5FEB\u4E00\u70B9\uFF01\u624B\u5FC3\u624B\u80CC\uFF01",
            options: [
              "\u{1F91A} Palm up\n\u624B\u5FC3",
              "\u270B Palm down\n\u624B\u80CC"
            ]
          },
          {
            q: "Eyes closed. Lat tali lat!\n\u95ED\u4E0A\u773C\u775B\uFF0C\u624B\u5FC3\u624B\u80CC\uFF01",
            options: [
              "\u{1F91A} Palm up\n\u624B\u5FC3",
              "\u270B Palm down\n\u624B\u80CC"
            ]
          },
          {
            q: "Like your primary school days. Lat tali lat!\n\u50CF\u5C0F\u5B66\u65F6\u4E00\u6837\uFF0C\u624B\u5FC3\u624B\u80CC\uFF01",
            options: [
              "\u{1F91A} Palm up\n\u624B\u5FC3",
              "\u270B Palm down\n\u624B\u80CC"
            ]
          },
          {
            q: "No cheating. Lat tali lat!\n\u4E0D\u53EF\u4EE5\u4F5C\u5F0A\uFF0C\u624B\u5FC3\u624B\u80CC\uFF01",
            options: [
              "\u{1F91A} Palm up\n\u624B\u5FC3",
              "\u270B Palm down\n\u624B\u80CC"
            ]
          },
          {
            q: "Follow your heart. Lat tali lat!\n\u8DDF\u7740\u611F\u89C9\u8D70\uFF0C\u624B\u5FC3\u624B\u80CC\uFF01",
            options: [
              "\u{1F91A} Palm up\n\u624B\u5FC3",
              "\u270B Palm down\n\u624B\u80CC"
            ]
          },
          {
            q: "Change or stay? Lat tali lat!\n\u6362\u4E0D\u6362\uFF1F\u624B\u5FC3\u624B\u80CC\uFF01",
            options: [
              "\u{1F91A} Palm up\n\u624B\u5FC3",
              "\u270B Palm down\n\u624B\u80CC"
            ]
          },
          {
            q: "The loudest chant so far. Lat tali lat!\n\u558A\u5927\u58F0\u4E00\u70B9\uFF01\u624B\u5FC3\u624B\u80CC\uFF01",
            options: [
              "\u{1F91A} Palm up\n\u624B\u5FC3",
              "\u270B Palm down\n\u624B\u80CC"
            ]
          },
          {
            q: "Last one! Lat tali lat tali tam plom!\n\u6700\u540E\u4E00\u6B21\uFF01\u624B\u5FC3\u624B\u80CC\uFF01",
            options: [
              "\u{1F91A} Palm up\n\u624B\u5FC3",
              "\u270B Palm down\n\u624B\u80CC"
            ]
          }
        ],
        taglineZh: "\u6234\u7740\u5723\u8BDE\u624B\u5957\u73A9\u624B\u5FC3\u624B\u80CC",
        rulesZh: [
          "\u5927\u5BB6\u8DDF\u7740\u7535\u89C6\u4E00\u8D77\u558A",
          "\u9009\u624B\u5FC3\u6216\u624B\u80CC",
          "\u4EBA\u5C11\u7684\u90A3\u8FB9\u8D62"
        ],
        minutes: 2,
        ready: true,
        cat: "luck"
      },
      {
        id: "santa-spotter",
        name: "Santa Spotter",
        nameZh: "\u6293\u5723\u8BDE\u8001\u4EBA",
        type: "react",
        icon: "\u{1F385}",
        tagline: "So many red things, only one Santa",
        rules: [
          "Watch the TV",
          "Tap the moment Santa appears",
          "Tapping a decoy costs you"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "seated"
        ],
        options: {
          rounds: 6,
          target: "\u{1F385}",
          decoys: [
            "\u{1F9E7}",
            "\u{1F3EE}",
            "\u{1F432}",
            "\u{1F9E8}"
          ]
        },
        content: [],
        taglineZh: "\u4E00\u5806\u7EA2\u8272\u7684\u4E1C\u897F\uFF0C\u5723\u8BDE\u8001\u4EBA\u53EA\u6709\u4E00\u4E2A",
        rulesZh: [
          "\u770B\u7740\u7535\u89C6",
          "\u5723\u8BDE\u8001\u4EBA\u4E00\u51FA\u73B0\u5C31\u70B9",
          "\u70B9\u9519\u8981\u6263\u5206"
        ],
        minutes: 1,
        ready: true,
        cat: "race"
      },
      {
        id: "emoji-makan",
        name: "Santa's Emoji Makan",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u627E\u5403",
        type: "guess",
        icon: "\u{1F35C}",
        tagline: "Santa sends emoji because he cannot spell nasi lemak",
        rules: [
          "Look at the puzzle on the TV",
          "Type your answer on the phone",
          "Faster guesses score more"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "calm",
          "seated",
          "food"
        ],
        options: {
          rounds: 6,
          seconds: 30
        },
        content: [
          {
            prompt: "\u{1F35A}\u{1F965}\u{1F95A}\u{1F336}\uFE0F",
            hints: [
              "Good for any meal\n\u65E9\u5348\u665A\u90FD\u53EF\u4EE5\u5403",
              "N___ L____"
            ],
            answers: [
              "nasi lemak",
              "\u6930\u6D46\u996D"
            ]
          },
          {
            prompt: "\u{1F362}\u{1F95C}\u{1F525}",
            hints: [
              "Dip it in peanut sauce\n\u8981\u6CBE\u82B1\u751F\u9171",
              "S____"
            ],
            answers: [
              "satay",
              "\u6C99\u7239"
            ]
          },
          {
            prompt: "\u{1F437}\u{1F9B4}\u{1F375}",
            hints: [
              "Klang is proud of it\n\u5DF4\u751F\u4EBA\u7684\u9A84\u50B2",
              "B__ K__ T__"
            ],
            answers: [
              "bak kut teh",
              "bkt",
              "\u8089\u9AA8\u8336"
            ]
          },
          {
            prompt: "\u2615\u2B06\uFE0F\u2B07\uFE0F",
            hints: [
              "The higher, the better\n\u62C9\u5F97\u8D8A\u9AD8\u8D8A\u597D",
              "T__ T____"
            ],
            answers: [
              "teh tarik",
              "\u62C9\u8336"
            ]
          },
          {
            prompt: "\u{1F9CA}\u{1F7E2}\u{1F965}",
            hints: [
              "Brown sugar on top\n\u4E0A\u9762\u6DCB\u6930\u7CD6",
              "C_____"
            ],
            answers: [
              "cendol",
              "chendol",
              "\u714E\u854A"
            ]
          },
          {
            prompt: "\u{1F414}\u{1F35A}",
            hints: [
              "Named after Hainan\n\u540D\u5B57\u91CC\u6709\u6D77\u5357",
              "C______ R___"
            ],
            answers: [
              "chicken rice",
              "hainanese chicken rice",
              "\u9E21\u996D",
              "\u6D77\u5357\u9E21\u996D"
            ]
          },
          {
            prompt: "\u{1F95F}\u{1F9FA}\u{1FAD6}",
            hints: [
              "Yum cha!\n\u53BB\u996E\u8336\uFF01",
              "D__ S__"
            ],
            answers: [
              "dim sum",
              "\u70B9\u5FC3"
            ]
          },
          {
            prompt: "\u{1F372}\u{1F525}\u{1F96C}\u{1F990}",
            hints: [
              "Everybody cooks in one pot\n\u5927\u5BB6\u5728\u540C\u4E00\u9505\u716E",
              "S________"
            ],
            answers: [
              "steamboat",
              "hotpot",
              "hot pot",
              "\u706B\u9505"
            ]
          },
          {
            prompt: "\u{1F41F}\u{1F957}\u{1F962}\u{1F64C}",
            hints: [
              "Higher! Huat ah!\n\u8D8A\u9AD8\u8D8A\u597D\uFF01\u53D1\u554A\uFF01",
              "Y__ S___"
            ],
            answers: [
              "yee sang",
              "yu sheng",
              "yusheng",
              "lou sang",
              "lo hei",
              "\u9C7C\u751F",
              "\u635E\u751F"
            ]
          },
          {
            prompt: "\u{1F965}\u{1F35E}\u{1F95A}\u2615",
            hints: [
              "Kopitiam breakfast\n\u8336\u5BA4\u65E9\u9910",
              "K___ T____"
            ],
            answers: [
              "kaya toast",
              "roti kaya",
              "\u5496\u6930\u5410\u53F8"
            ]
          },
          {
            prompt: "\u{1F451}\u{1F348}\u{1F922}\u{1F60D}",
            hints: [
              "The king of fruits\n\u6C34\u679C\u4E4B\u738B",
              "D_____"
            ],
            answers: [
              "durian",
              "\u69B4\u83B2"
            ]
          },
          {
            prompt: "\u{1F315}\u{1F96E}",
            hints: [
              "Eaten with lanterns\n\u63D0\u706F\u7B3C\u65F6\u5403",
              "M_______"
            ],
            answers: [
              "mooncake",
              "moon cake",
              "\u6708\u997C"
            ]
          }
        ],
        taglineZh: "\u4ED6\u4E0D\u4F1A\u62FC nasi lemak,\u53EA\u597D\u53D1\u8868\u60C5",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u8C1C\u9898",
          "\u5728\u624B\u673A\u4E0A\u8F93\u5165\u7B54\u6848",
          "\u8D8A\u5FEB\u731C\u4E2D\uFF0C\u5206\u6570\u8D8A\u9AD8"
        ],
        minutes: 4,
        ready: true,
        cat: "words"
      },
      {
        id: "most-likely-lah",
        name: "Naughty List: Most Likely To",
        nameZh: "\u987D\u76AE\u540D\u5355\uFF1A\u8C01\u6700\u6709\u53EF\u80FD",
        type: "vote",
        icon: "\u{1F449}",
        tagline: "Santa needs witnesses, and you know too much",
        rules: [
          "Read the question on the TV",
          "Vote for one of the players shown",
          "Score by matching the crowd"
        ],
        minPlayers: 4,
        tags: [
          "easy",
          "calm",
          "seated",
          "local"
        ],
        options: {
          rounds: 6,
          seconds: 15,
          of: "players",
          win: "majority"
        },
        content: [
          {
            q: 'Who will say "on the way" while still in the shower?\n\u8C01\u4F1A\u8BF4\u201C\u5728\u8DEF\u4E0A\u4E86\u201D\uFF0C\u5176\u5B9E\u8FD8\u5728\u51B2\u51C9\uFF1F'
          },
          {
            q: "Who will drive 40 minutes for a bowl of noodles?\n\u8C01\u4F1A\u4E3A\u4E86\u4E00\u7897\u9762\u5F00\u8F66 40 \u5206\u949F\uFF1F"
          },
          {
            q: "Who will fight to pay the bill, then really pay?\n\u8C01\u4F1A\u62A2\u7740\u4ED8\u94B1\uFF0C\u800C\u4E14\u771F\u7684\u4ED8\uFF1F"
          },
          {
            q: "Who will fight to pay the bill, very slowly?\n\u8C01\u4F1A\u62A2\u7740\u4ED8\u94B1\uFF0C\u4F46\u52A8\u4F5C\u5F88\u6162\uFF1F"
          },
          {
            q: "Who will tapau all the leftovers tonight?\n\u8C01\u4ECA\u665A\u4F1A\u628A\u5269\u83DC\u5168\u90E8\u6253\u5305\uFF1F"
          },
          {
            q: "Who will still have the plastic on their new phone?\n\u8C01\u7684\u65B0\u624B\u673A\u5230\u73B0\u5728\u8FD8\u6CA1\u6495\u819C\uFF1F"
          },
          {
            q: "Who will reply to the group chat three days later?\n\u8C01\u4F1A\u4E09\u5929\u540E\u624D\u56DE\u590D\u7FA4\u7EC4\uFF1F"
          },
          {
            q: "Who will bring their own chilli padi to a five-star hotel?\n\u8C01\u4F1A\u5E26\u81EA\u5DF1\u7684\u5C0F\u8FA3\u6912\u53BB\u4E94\u661F\u9152\u5E97\uFF1F"
          },
          {
            q: 'Who will cut the queue and say "I ask only"?\n\u8C01\u4F1A\u63D2\u961F\uFF0C\u7136\u540E\u8BF4\u201C\u6211\u95EE\u4E00\u4E0B\u800C\u5DF2\u201D\uFF1F'
          },
          {
            q: 'Who will fall asleep with the TV on and say "I am watching"?\n\u8C01\u4F1A\u5F00\u7740\u7535\u89C6\u7761\u7740\uFF0C\u8FD8\u8BF4\u201C\u6211\u5728\u770B\u201D\uFF1F'
          },
          {
            q: 'Who will win at mahjong and say "luck only lah"?\n\u8C01\u6253\u9EBB\u5C06\u8D62\u4E86\u4F1A\u8BF4\u201C\u8FD0\u6C14\u800C\u5DF2\u5566\u201D\uFF1F'
          },
          {
            q: "Who will hold the KTV microphone and never let go?\n\u8C01\u62FF\u5230K\u6B4C\u9EA6\u514B\u98CE\u5C31\u4E0D\u653E\u624B\uFF1F"
          },
          {
            q: "Who will wear a jacket because the air-con is too cold?\n\u8C01\u4F1A\u5ACC\u51B7\u6C14\u592A\u51B7\uFF0C\u7A7F\u5916\u5957\uFF1F"
          },
          {
            q: "Who will compare the price at three shops, then go back to the first?\n\u8C01\u4F1A\u6BD4\u4E09\u5BB6\u4EF7\u94B1\uFF0C\u6700\u540E\u56DE\u5230\u7B2C\u4E00\u5BB6\u4E70\uFF1F"
          },
          {
            q: "Who will ask Santa for a discount?\n\u8C01\u4F1A\u8DDF\u5723\u8BDE\u8001\u4EBA\u8BB2\u4EF7\uFF1F"
          },
          {
            q: "Who will wrap a Christmas present in newspaper?\n\u8C01\u4F1A\u7528\u62A5\u7EB8\u5305\u5723\u8BDE\u793C\u7269\uFF1F"
          },
          {
            q: "Who will peek at the presents tonight?\n\u8C01\u4ECA\u665A\u4F1A\u5077\u770B\u793C\u7269\uFF1F"
          },
          {
            q: "Who would Santa put on the naughty list first?\n\u5723\u8BDE\u8001\u4EBA\u4F1A\u5148\u628A\u8C01\u653E\u8FDB\u987D\u76AE\u540D\u5355\uFF1F"
          },
          {
            q: "Who will eat Santa's biscuits and blame Rudolph?\n\u8C01\u4F1A\u5403\u6389\u5723\u8BDE\u8001\u4EBA\u7684\u997C\u5E72\uFF0C\u518D\u8D56\u7ED9\u9C81\u9053\u592B\uFF1F"
          }
        ],
        taglineZh: "\u5723\u8BDE\u8001\u4EBA\u8981\u8BC1\u4EBA\uFF0C\u800C\u4F60\u77E5\u9053\u592A\u591A",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u95EE\u9898",
          "\u6295\u7ED9\u753B\u9762\u4E0A\u7684\u5176\u4E2D\u4E00\u4F4D\u73A9\u5BB6",
          "\u8DDF\u5927\u5BB6\u9009\u4E00\u6837\u5C31\u5F97\u5206"
        ],
        minutes: 3,
        ready: true,
        cat: "together"
      },
      {
        id: "lucky-ang-pow",
        name: "Ang Pow Christmas Tree",
        nameZh: "\u5723\u8BDE\u6811\u62BD\u7EA2\u5305",
        type: "spot",
        icon: "\u{1F9E7}",
        tagline: "The tree is full of ang pows, but two are empty",
        rules: [
          "Four ang pows hang on the TV",
          "Pick one on your phone",
          "Two are empty; the others score"
        ],
        minPlayers: 2,
        tags: [
          "easy",
          "calm",
          "luck",
          "seated",
          "money"
        ],
        options: {
          rounds: 5,
          seconds: 12,
          bad: 2
        },
        content: [
          {
            q: "Santa forgot the gifts, so he brought ang pows.\n\u5723\u8BDE\u8001\u4EBA\u5FD8\u4E86\u5E26\u793C\u7269\uFF0C\u53EA\u597D\u5E26\u7EA2\u5305\u3002",
            options: [
              "\u{1F9E7} Huat\n\u53D1",
              "\u{1F9E7} Fook\n\u798F",
              "\u{1F9E7} Ong\n\u65FA",
              "\u{1F9E7} Lucky 8\n\u5E78\u8FD0 8"
            ]
          },
          {
            q: "He asked the elves to pack them. Mistake.\n\u4ED6\u53EB\u7CBE\u7075\u5305\u7EA2\u5305\u3002\u5927\u9519\u7279\u9519\u3002",
            options: [
              "\u{1F9E7} Huat\n\u53D1",
              "\u{1F9E7} Fook\n\u798F",
              "\u{1F9E7} Ong\n\u65FA",
              "\u{1F9E7} Lucky 8\n\u5E78\u8FD0 8"
            ]
          },
          {
            q: "One of them feels thick. Maybe tissue.\n\u6709\u4E00\u4E2A\u539A\u539A\u7684\uFF0C\u53EF\u80FD\u662F\u7EB8\u5DFE\u3002",
            options: [
              "\u{1F9E7} Huat\n\u53D1",
              "\u{1F9E7} Fook\n\u798F",
              "\u{1F9E7} Ong\n\u65FA",
              "\u{1F9E7} Lucky 8\n\u5E78\u8FD0 8"
            ]
          },
          {
            q: "Your cousin already shook all of them.\n\u4F60\u7684\u8868\u54E5\u5DF2\u7ECF\u5168\u90E8\u6447\u8FC7\u4E86\u3002",
            options: [
              "\u{1F9E7} Huat\n\u53D1",
              "\u{1F9E7} Fook\n\u798F",
              "\u{1F9E7} Ong\n\u65FA",
              "\u{1F9E7} Lucky 8\n\u5E78\u8FD0 8"
            ]
          },
          {
            q: "Auntie says take the small one.\n\u5B89\u5A23\u8BF4\uFF0C\u62FF\u5C0F\u7684\u90A3\u4E2A\u3002",
            options: [
              "\u{1F9E7} Huat\n\u53D1",
              "\u{1F9E7} Fook\n\u798F",
              "\u{1F9E7} Ong\n\u65FA",
              "\u{1F9E7} Lucky 8\n\u5E78\u8FD0 8"
            ]
          },
          {
            q: "Uncle says take the red one. All are red.\n\u5B89\u54E5\u8BF4\uFF0C\u62FF\u7EA2\u7684\u3002\u5168\u90E8\u90FD\u662F\u7EA2\u7684\u3002",
            options: [
              "\u{1F9E7} Huat\n\u53D1",
              "\u{1F9E7} Fook\n\u798F",
              "\u{1F9E7} Ong\n\u65FA",
              "\u{1F9E7} Lucky 8\n\u5E78\u8FD0 8"
            ]
          },
          {
            q: "The lion has chewed on one of them.\n\u6709\u4E00\u4E2A\u88AB\u72EE\u5B50\u54AC\u8FC7\u3002",
            options: [
              "\u{1F9E7} Huat\n\u53D1",
              "\u{1F9E7} Fook\n\u798F",
              "\u{1F9E7} Ong\n\u65FA",
              "\u{1F9E7} Lucky 8\n\u5E78\u8FD0 8"
            ]
          },
          {
            q: "The number 8 cannot be wrong. Right?\n\u6570\u5B57 8 \u4E0D\u4F1A\u9519\u7684\uFF0C\u5BF9\u5427\uFF1F",
            options: [
              "\u{1F9E7} Huat\n\u53D1",
              "\u{1F9E7} Fook\n\u798F",
              "\u{1F9E7} Ong\n\u65FA",
              "\u{1F9E7} Lucky 8\n\u5E78\u8FD0 8"
            ]
          },
          {
            q: "This one is from the boss.\n\u8FD9\u4E2A\u662F\u8001\u677F\u7ED9\u7684\u3002",
            options: [
              "\u{1F9E7} Huat\n\u53D1",
              "\u{1F9E7} Fook\n\u798F",
              "\u{1F9E7} Ong\n\u65FA",
              "\u{1F9E7} Lucky 8\n\u5E78\u8FD0 8"
            ]
          },
          {
            q: "Last ang pow of the night. Huat ah!\n\u4ECA\u665A\u6700\u540E\u4E00\u4E2A\u7EA2\u5305\u3002\u53D1\u554A\uFF01",
            options: [
              "\u{1F9E7} Huat\n\u53D1",
              "\u{1F9E7} Fook\n\u798F",
              "\u{1F9E7} Ong\n\u65FA",
              "\u{1F9E7} Lucky 8\n\u5E78\u8FD0 8"
            ]
          }
        ],
        taglineZh: "\u6811\u4E0A\u6302\u6EE1\u7EA2\u5305\uFF0C\u4F46\u6709\u4E24\u4E2A\u662F\u7A7A\u7684",
        rulesZh: [
          "\u7535\u89C6\u4E0A\u6302\u7740\u56DB\u4E2A\u7EA2\u5305",
          "\u5728\u624B\u673A\u4E0A\u9009\u4E00\u4E2A",
          "\u4E24\u4E2A\u662F\u7A7A\u7684\uFF0C\u5176\u4ED6\u90FD\u6709\u5206"
        ],
        minutes: 2,
        ready: true,
        cat: "luck"
      },
      {
        id: "who-is-undercover",
        name: "Who Is the Undercover Elf?",
        nameZh: "\u8C01\u662F\u5367\u5E95\u7CBE\u7075",
        type: "imposter",
        icon: "\u{1F575}\uFE0F",
        tagline: "Everyone has the same word, except one sneaky elf",
        rules: [
          "Your phone shows a secret word",
          "Say one clue, not the word itself",
          "Vote out who has the different word"
        ],
        minPlayers: 4,
        tags: [
          "competitive",
          "seated"
        ],
        options: {
          rounds: 2,
          talkSeconds: 120
        },
        content: [
          {
            word: "teh tarik\n\u62C9\u8336",
            other: "milk tea\n\u5976\u8336"
          },
          {
            word: "Christmas tree\n\u5723\u8BDE\u6811",
            other: "kumquat tree\n\u5E74\u6854\u6811"
          },
          {
            word: "Santa Claus\n\u5723\u8BDE\u8001\u4EBA",
            other: "God of Fortune\n\u8D22\u795E\u7237"
          },
          {
            word: "Christmas gift\n\u5723\u8BDE\u793C\u7269",
            other: "ang pow\n\u7EA2\u5305"
          },
          {
            word: "durian\n\u69B4\u83B2",
            other: "jackfruit\n\u83E0\u841D\u871C"
          },
          {
            word: "turkey\n\u706B\u9E21",
            other: "roast duck\n\u70E7\u9E2D"
          },
          {
            word: "reindeer\n\u9A6F\u9E7F",
            other: "lion dance lion\n\u821E\u72EE\u7684\u72EE\u5B50"
          },
          {
            word: "steamboat\n\u706B\u9505",
            other: "soup\n\u6C64"
          },
          {
            word: "snowman\n\u96EA\u4EBA",
            other: "ice kacang\n\u7EA2\u8C46\u51B0"
          },
          {
            word: "log cake\n\u5723\u8BDE\u6811\u5934\u86CB\u7CD5",
            other: "mooncake\n\u6708\u997C"
          },
          {
            word: "Jingle Bells\n\u94C3\u513F\u54CD\u53EE\u5F53",
            other: "Gong Xi Gong Xi\n\u606D\u559C\u606D\u559C"
          },
          {
            word: "mahjong\n\u9EBB\u5C06",
            other: "poker\n\u6251\u514B\u724C"
          }
        ],
        taglineZh: "\u5927\u5BB6\u7684\u8BCD\u90FD\u4E00\u6837\uFF0C\u53EA\u6709\u4E00\u4E2A\u7CBE\u7075\u4E0D\u540C",
        rulesZh: [
          "\u624B\u673A\u4F1A\u663E\u793A\u4E00\u4E2A\u79D8\u5BC6\u8BCD",
          "\u8BF4\u4E00\u4E2A\u63D0\u793A\uFF0C\u4E0D\u80FD\u8BF4\u51FA\u90A3\u4E2A\u8BCD",
          "\u6295\u7968\u627E\u51FA\u8BCD\u4E0D\u540C\u7684\u4EBA"
        ],
        minutes: 6,
        ready: true,
        cat: "bluff"
      },
      {
        id: "lou-sang-toss",
        name: "Christmas Lou Sang",
        nameZh: "\u5723\u8BDE\u635E\u751F",
        type: "mash",
        icon: "\u{1F962}",
        tagline: "Higher! Higher! Huat ah!",
        rules: [
          "Hold your phone tight",
          "Shake it up like tossing yee sang",
          "Highest toss wins. Shout Huat!"
        ],
        minPlayers: 2,
        tags: [
          "competitive",
          "easy",
          "crazy",
          "seated",
          "shows"
        ],
        options: {
          seconds: 15,
          gesture: "shake",
          runner: "\u{1F962}"
        },
        content: [],
        taglineZh: "\u8D8A\u635E\u8D8A\u9AD8\uFF01\u53D1\u554A\uFF01",
        rulesZh: [
          "\u628A\u624B\u673A\u6293\u7D27",
          "\u50CF\u635E\u751F\u4E00\u6837\u7528\u529B\u6447",
          "\u635E\u5F97\u6700\u9AD8\u7684\u8D62\uFF0C\u8BB0\u5F97\u558A\u53D1\uFF01"
        ],
        minutes: 1,
        ready: true,
        cat: "race"
      },
      {
        id: "kopitiam-order",
        name: "Santa Orders Kopi",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u70B9\u5496\u5561",
        type: "choice",
        icon: "\u2615",
        tagline: "Help Santa before Uncle gets impatient",
        rules: [
          "Read it on the TV",
          "Tap your answer on the phone",
          "Faster right answers score more"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "calm",
          "seated",
          "food",
          "family",
          "local"
        ],
        options: {
          rounds: 6,
          seconds: 12
        },
        content: [
          {
            q: "Kopi-O kosong",
            options: [
              "Black coffee with sugar\n\u9ED1\u5496\u5561\u52A0\u7CD6",
              "Coffee with condensed milk\n\u5496\u5561\u52A0\u70BC\u5976",
              "Black coffee, no sugar\n\u9ED1\u5496\u5561\u4E0D\u52A0\u7CD6",
              "Iced coffee with milk\n\u51B0\u5496\u5561\u52A0\u5976"
            ],
            answer: 2
          },
          {
            q: "Kopi peng",
            options: [
              "Iced coffee with condensed milk\n\u51B0\u5496\u5561\u52A0\u70BC\u5976",
              "Hot black coffee\n\u70ED\u9ED1\u5496\u5561",
              "Iced tea\n\u51B0\u8336",
              "Coffee mixed with tea\n\u5496\u5561\u6DF7\u8336"
            ],
            answer: 0
          },
          {
            q: "Teh-C",
            options: [
              "Tea with ginger\n\u59DC\u8336",
              "Tea with no milk\n\u8336\u4E0D\u52A0\u5976",
              "Tea with lemon\n\u67E0\u6AAC\u8336",
              "Tea with evaporated milk and sugar\n\u8336\u52A0\u6DE1\u5976\u548C\u7CD6"
            ],
            answer: 3
          },
          {
            q: "Cham",
            options: [
              "Coffee and tea mixed together\n\u5496\u5561\u548C\u8336\u6DF7\u5728\u4E00\u8D77",
              "Milo and coffee\n\u7F8E\u7984\u52A0\u5496\u5561",
              "Soya milk and coffee\n\u8C46\u6D46\u52A0\u5496\u5561",
              "Chocolate and tea\n\u5DE7\u514B\u529B\u52A0\u8336"
            ],
            answer: 0
          },
          {
            q: "Kopi siu dai",
            options: [
              "Coffee, extra sugar\n\u5496\u5561\u591A\u7CD6",
              "Coffee, extra milk\n\u5496\u5561\u591A\u5976",
              "Coffee, extra ice\n\u5496\u5561\u591A\u51B0",
              "Coffee, less sugar\n\u5496\u5561\u5C11\u7CD6"
            ],
            answer: 3
          },
          {
            q: "Kopi gau",
            options: [
              "Strong, thick coffee\n\u6D53\u5496\u5561",
              "Cold coffee\n\u51B7\u5496\u5561",
              "Coffee in a bag\n\u888B\u88C5\u5496\u5561",
              "Weak coffee\n\u6DE1\u5496\u5561"
            ],
            answer: 0
          },
          {
            q: "Michael Jackson",
            options: [
              "Soya milk with grass jelly\n\u8C46\u6D46\u52A0\u4ED9\u8349",
              "Black tea with lemon\n\u67E0\u6AAC\u7EA2\u8336",
              "Coffee with coconut\n\u5496\u5561\u52A0\u6930\u5B50",
              "Milo with ice cream\n\u7F8E\u7984\u52A0\u96EA\u7CD5"
            ],
            answer: 0
          },
          {
            q: "Teh halia",
            options: [
              "Pandan tea\n\u73ED\u5170\u8336",
              "Ginger tea\n\u59DC\u8336",
              "Lemon tea\n\u67E0\u6AAC\u8336",
              "Rose tea\n\u73AB\u7470\u8336"
            ],
            answer: 1
          },
          {
            q: "Neslo",
            options: [
              "Two cups of Milo\n\u4E24\u676F\u7F8E\u7984",
              "Nescaf\xE9 with tea\n\u96C0\u5DE2\u5496\u5561\u52A0\u8336",
              "Milo with tea\n\u7F8E\u7984\u52A0\u8336",
              "Nescaf\xE9 with Milo\n\u96C0\u5DE2\u5496\u5561\u52A0\u7F8E\u7984"
            ],
            answer: 3
          },
          {
            q: "Teh-O",
            options: [
              "Orange tea\n\u6A59\u8336",
              "Tea with sugar, no milk\n\u8336\u52A0\u7CD6\u4E0D\u52A0\u5976",
              "Tea with milk, no sugar\n\u8336\u52A0\u5976\u4E0D\u52A0\u7CD6",
              "Tea with nothing\n\u8336\u4EC0\u4E48\u90FD\u4E0D\u52A0"
            ],
            answer: 1
          },
          {
            q: "Suet cha",
            options: [
              "Chinese tea with ice\n\u5510\u8336\u52A0\u51B0",
              "Tea with milk foam\n\u5976\u76D6\u8336",
              "Tea with salt\n\u54B8\u8336",
              "Hot Chinese tea\n\u70ED\u5510\u8336"
            ],
            answer: 0
          },
          {
            q: "Kopi poh",
            options: [
              "Coffee with butter\n\u5496\u5561\u52A0\u725B\u6CB9",
              "Extra strong coffee\n\u7279\u6D53\u5496\u5561",
              "Coffee with an egg\n\u5496\u5561\u52A0\u86CB",
              "Weak, thin coffee\n\u6DE1\u5496\u5561"
            ],
            answer: 3
          }
        ],
        taglineZh: "\u8D81\u5B89\u54E5\u8FD8\u6CA1\u4E0D\u8010\u70E6\uFF0C\u5E2E\u5E2E\u5723\u8BDE\u8001\u4EBA",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u9898\u76EE",
          "\u5728\u624B\u673A\u4E0A\u70B9\u7B54\u6848",
          "\u7B54\u5BF9\u53C8\u5FEB\uFF0C\u5206\u6570\u66F4\u9AD8"
        ],
        minutes: 2,
        ready: true,
        cat: "quiz"
      },
      {
        id: "yam-seng",
        name: "Santa's Yam Seng",
        nameZh: "\u5723\u8BDE\u996E\u80DC",
        type: "room",
        icon: "\u{1F942}",
        tagline: "Longest yaaaaaaam wins the toast",
        rules: [
          "Take one deep breath",
          "Shout Yaaaaam... and hold it",
          "Longest before Seng! wins"
        ],
        minPlayers: 2,
        tags: [
          "easy",
          "crazy",
          "funny",
          "active",
          "local"
        ],
        options: {
          rounds: 1,
          seconds: 60,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        note: "One by one or table against table. No alcohol needed; any drink or none will do. The TV can show a stopwatch.",
        taglineZh: "\u558A\u5F97\u6700\u957F\u7684\u4EBA\u8D62",
        rulesZh: [
          "\u6DF1\u6DF1\u5438\u4E00\u53E3\u6C14",
          "\u5927\u558A\u996E\u2026\u2026\u4E0D\u8981\u505C",
          "\u558A\u201C\u80DC\u201D\u4E4B\u524D\u6700\u957F\u7684\u8D62"
        ],
        minutes: 2,
        ready: true,
        cat: "move"
      },
      {
        id: "doodle-lah",
        name: "Santa's Holiday Doodle",
        nameZh: "\u5723\u8BDE\u5927\u9A6C\u4F60\u753B\u6211\u731C",
        type: "draw",
        icon: "\u{1F3A8}",
        tagline: "Santa draws what he saw in Malaysia",
        rules: [
          "The artist gets a secret word",
          "Everyone else types guesses",
          "Fast guessers and the artist both score"
        ],
        minPlayers: 3,
        tags: [
          "easy",
          "seated",
          "local"
        ],
        options: {
          rounds: 4,
          seconds: 60
        },
        content: [
          {
            word: "durian\n\u69B4\u83B2",
            answers: [
              "durian",
              "\u69B4\u83B2"
            ]
          },
          {
            word: "satay\n\u6C99\u7239",
            answers: [
              "satay",
              "\u6C99\u7239"
            ]
          },
          {
            word: "lion dance\n\u821E\u72EE",
            answers: [
              "lion dance",
              "\u821E\u72EE"
            ]
          },
          {
            word: "teh tarik\n\u62C9\u8336",
            answers: [
              "teh tarik",
              "\u62C9\u8336"
            ]
          },
          {
            word: "ang pow\n\u7EA2\u5305",
            answers: [
              "ang pow",
              "angpow",
              "ang pao",
              "\u7EA2\u5305"
            ]
          },
          {
            word: "traffic jam\n\u585E\u8F66",
            answers: [
              "traffic jam",
              "jam",
              "\u585E\u8F66"
            ]
          },
          {
            word: "KLCC\n\u53CC\u5CF0\u5854",
            answers: [
              "klcc",
              "twin towers",
              "petronas twin towers",
              "\u53CC\u5CF0\u5854"
            ]
          },
          {
            word: "mahjong\n\u9EBB\u5C06",
            answers: [
              "mahjong",
              "\u9EBB\u5C06"
            ]
          },
          {
            word: "steamboat\n\u706B\u9505",
            answers: [
              "steamboat",
              "hotpot",
              "\u706B\u9505"
            ]
          },
          {
            word: "lantern\n\u706F\u7B3C",
            answers: [
              "lantern",
              "\u706F\u7B3C"
            ]
          },
          {
            word: "roti canai\n\u5370\u5EA6\u714E\u997C",
            answers: [
              "roti canai",
              "\u5370\u5EA6\u714E\u997C"
            ]
          },
          {
            word: "flip-flops\n\u62D6\u978B",
            answers: [
              "flip flops",
              "slippers",
              "selipar",
              "\u62D6\u978B",
              "flip-flops"
            ]
          },
          {
            word: "firecrackers\n\u97AD\u70AE",
            answers: [
              "firecrackers",
              "firecracker",
              "\u97AD\u70AE"
            ]
          },
          {
            word: "chopsticks\n\u7B77\u5B50",
            answers: [
              "chopsticks",
              "\u7B77\u5B50"
            ]
          },
          {
            word: "Christmas tree\n\u5723\u8BDE\u6811",
            answers: [
              "christmas tree",
              "\u5723\u8BDE\u6811"
            ]
          },
          {
            word: "Santa at the beach\n\u5723\u8BDE\u8001\u4EBA\u5728\u6D77\u8FB9",
            answers: [
              "santa at the beach",
              "santa on the beach",
              "santa beach",
              "\u5723\u8BDE\u8001\u4EBA\u5728\u6D77\u8FB9"
            ]
          }
        ],
        taglineZh: "\u5723\u8BDE\u8001\u4EBA\u753B\u4ED6\u5728\u5927\u9A6C\u770B\u5230\u7684\u4E1C\u897F",
        rulesZh: [
          "\u753B\u753B\u7684\u4EBA\u4F1A\u62FF\u5230\u79D8\u5BC6\u8BCD",
          "\u5176\u4ED6\u4EBA\u8F93\u5165\u7B54\u6848",
          "\u731C\u5F97\u5FEB\u7684\u4EBA\u548C\u753B\u7684\u4EBA\u90FD\u5F97\u5206"
        ],
        minutes: 5,
        ready: true,
        cat: "draw"
      },
      {
        id: "auntie-says",
        name: "What Auntie Says at Christmas",
        nameZh: "\u5723\u8BDE\u8282\u5B89\u5A23\u8BF4\u4EC0\u4E48",
        type: "caption",
        icon: "\u{1F475}",
        tagline: "You already know what she will say",
        rules: [
          "Read the prompt and type your answer",
          "Answers go head to head on the TV",
          "Everyone votes for the funnier one"
        ],
        minPlayers: 4,
        tags: [
          "crazy",
          "funny",
          "seated",
          "family"
        ],
        options: {
          rounds: 2,
          seconds: 45
        },
        content: [
          {
            prompt: "You arrive at the Christmas party in shorts. Auntie says...\n\u4F60\u7A7F\u77ED\u88E4\u53BB\u5723\u8BDE\u6D3E\u5BF9\u3002\u5B89\u5A23\u8BF4\u2026\u2026"
          },
          {
            prompt: "You take a second plate of food. Auntie says...\n\u4F60\u62FF\u7B2C\u4E8C\u76D8\u98DF\u7269\u3002\u5B89\u5A23\u8BF4\u2026\u2026"
          },
          {
            prompt: "You do NOT take a second plate of food. Auntie says...\n\u4F60\u6CA1\u6709\u62FF\u7B2C\u4E8C\u76D8\u98DF\u7269\u3002\u5B89\u5A23\u8BF4\u2026\u2026"
          },
          {
            prompt: "You show Auntie your new haircut. Auntie says...\n\u4F60\u7ED9\u5B89\u5A23\u770B\u4F60\u7684\u65B0\u53D1\u578B\u3002\u5B89\u5A23\u8BF4\u2026\u2026"
          },
          {
            prompt: "You tell Auntie the price of your coffee. Auntie says...\n\u4F60\u544A\u8BC9\u5B89\u5A23\u5496\u5561\u591A\u5C11\u94B1\u3002\u5B89\u5A23\u8BF4\u2026\u2026"
          },
          {
            prompt: "Auntie opens your Christmas present and says...\n\u5B89\u5A23\u6253\u5F00\u4F60\u9001\u7684\u5723\u8BDE\u793C\u7269\uFF0C\u7136\u540E\u8BF4\u2026\u2026"
          },
          {
            prompt: "You tell Auntie you are on a diet. Auntie says...\n\u4F60\u8DDF\u5B89\u5A23\u8BF4\u4F60\u5728\u51CF\u80A5\u3002\u5B89\u5A23\u8BF4\u2026\u2026"
          },
          {
            prompt: "Auntie sees Santa Claus for the first time and says...\n\u5B89\u5A23\u7B2C\u4E00\u6B21\u770B\u5230\u5723\u8BDE\u8001\u4EBA\uFF0C\u5979\u8BF4\u2026\u2026"
          }
        ],
        taglineZh: "\u4F60\u65E9\u5C31\u77E5\u9053\u5979\u4F1A\u8BF4\u4EC0\u4E48",
        rulesZh: [
          "\u770B\u9898\u76EE\uFF0C\u5199\u4E0B\u4F60\u7684\u7B54\u6848",
          "\u7B54\u6848\u5728\u7535\u89C6\u4E0A\u4E24\u4E24\u5BF9\u51B3",
          "\u5927\u5BB6\u6295\u7968\u9009\u66F4\u597D\u7B11\u7684"
        ],
        minutes: 4,
        ready: true,
        cat: "laugh"
      },
      {
        id: "pass-the-firecracker",
        name: "Pass the Exploding Present",
        nameZh: "\u4F20\u7206\u70B8\u793C\u7269",
        type: "hot",
        icon: "\u{1F381}",
        tagline: "Santa packed a firecracker by mistake",
        rules: [
          "An exploding present lands on a phone",
          "Tap to throw it to someone else",
          "Do not be holding it when it bangs"
        ],
        minPlayers: 3,
        tags: [
          "competitive",
          "seated",
          "gifts"
        ],
        options: {
          rounds: 4,
          item: "\u{1F381}",
          min: 8,
          max: 20
        },
        content: [],
        taglineZh: "\u5723\u8BDE\u8001\u4EBA\u4E0D\u5C0F\u5FC3\u5305\u4E86\u97AD\u70AE",
        rulesZh: [
          "\u4F1A\u7206\u70B8\u7684\u793C\u7269\u8DF3\u5230\u67D0\u4EBA\u7684\u624B\u673A",
          "\u70B9\u4E00\u4E0B\uFF0C\u4E22\u7ED9\u522B\u4EBA",
          "\u7206\u70B8\u65F6\u5343\u4E07\u522B\u5728\u4F60\u624B\u4E0A"
        ],
        minutes: 2,
        ready: true,
        cat: "race"
      },
      {
        id: "betul-or-bluff",
        name: "Santa: Betul or Bluff?",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u8BF4\u771F\u7684\u5047\u7684",
        type: "choice",
        icon: "\u{1F925}",
        tagline: "Uncle Santa told me one, sure true",
        rules: [
          "Read it on the TV",
          "Tap your answer on the phone",
          "Faster right answers score more"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "calm",
          "seated",
          "family",
          "local"
        ],
        options: {
          rounds: 6,
          seconds: 12
        },
        content: [
          {
            q: "Batu Caves has hundreds of steps to climb\n\u9ED1\u98CE\u6D1E\u6709\u51E0\u767E\u7EA7\u697C\u68AF\u8981\u722C",
            options: [
              "Betul\n\u771F\u7684",
              "Bluff\n\u5047\u7684"
            ],
            answer: 0,
            note: "There are 272.\n\u4E00\u5171 272 \u7EA7\u3002"
          },
          {
            q: "Milo was invented in Malaysia\n\u7F8E\u7984\u662F\u5728\u9A6C\u6765\u897F\u4E9A\u53D1\u660E\u7684",
            options: [
              "Betul\n\u771F\u7684",
              "Bluff\n\u5047\u7684"
            ],
            answer: 1,
            note: "It came from Australia. We just drink it better.\n\u5B83\u6765\u81EA\u6FB3\u6D32,\u6211\u4EEC\u53EA\u662F\u6BD4\u8F83\u4F1A\u559D\u3002"
          },
          {
            q: "Michelle Yeoh was born in Ipoh\n\u6768\u7D2B\u743C\u5728\u6021\u4FDD\u51FA\u751F",
            options: [
              "Betul\n\u771F\u7684",
              "Bluff\n\u5047\u7684"
            ],
            answer: 0
          },
          {
            q: "Santa has been banned from Genting because of the lift\n\u5723\u8BDE\u8001\u4EBA\u56E0\u4E3A\u7F06\u8F66\u7684\u4E8B\u88AB\u4E91\u9876\u7981\u6B62\u5165\u573A",
            options: [
              "Betul\n\u771F\u7684",
              "Bluff\n\u5047\u7684"
            ],
            answer: 1
          },
          {
            q: "The Petronas Twin Towers were once the tallest buildings in the world\n\u53CC\u5CF0\u5854\u66FE\u7ECF\u662F\u4E16\u754C\u6700\u9AD8\u7684\u5EFA\u7B51",
            options: [
              "Betul\n\u771F\u7684",
              "Bluff\n\u5047\u7684"
            ],
            answer: 0,
            note: "Until 2004.\n\u76F4\u5230 2004 \u5E74\u3002"
          },
          {
            q: 'Kuala Lumpur means "muddy meeting of rivers"\n\u5409\u9686\u5761\u7684\u610F\u601D\u662F\u201C\u6CE5\u6CDE\u7684\u6CB3\u53E3\u201D',
            options: [
              "Betul\n\u771F\u7684",
              "Bluff\n\u5047\u7684"
            ],
            answer: 0
          },
          {
            q: "Malaysia has 14 states\n\u9A6C\u6765\u897F\u4E9A\u6709 14 \u4E2A\u5DDE",
            options: [
              "Betul\n\u771F\u7684",
              "Bluff\n\u5047\u7684"
            ],
            answer: 1,
            note: "13 states and 3 federal territories.\n\u662F 13 \u5DDE\u548C 3 \u4E2A\u8054\u90A6\u76F4\u8F96\u533A\u3002"
          },
          {
            q: "You can ice skate inside a Malaysian shopping mall\n\u5728\u5927\u9A6C\u7684\u5546\u573A\u91CC\u53EF\u4EE5\u6E9C\u51B0",
            options: [
              "Betul\n\u771F\u7684",
              "Bluff\n\u5047\u7684"
            ],
            answer: 0
          },
          {
            q: "The Rafflesia, a giant flower found in Malaysia, smells of rose water\n\u5927\u9A6C\u7684\u5927\u738B\u82B1\u95FB\u8D77\u6765\u50CF\u73AB\u7470\u6C34",
            options: [
              "Betul\n\u771F\u7684",
              "Bluff\n\u5047\u7684"
            ],
            answer: 1,
            note: "It smells like rotten meat.\n\u5B83\u81ED\u5F97\u50CF\u70C2\u8089\u3002"
          },
          {
            q: "Jingle Bells was the first song played in space\nJingle Bells \u662F\u7B2C\u4E00\u9996\u5728\u592A\u7A7A\u6F14\u594F\u7684\u6B4C",
            options: [
              "Betul\n\u771F\u7684",
              "Bluff\n\u5047\u7684"
            ],
            answer: 0
          },
          {
            q: "It snows every January on Mount Kinabalu\n\u795E\u5C71\u6BCF\u5E74\u4E00\u6708\u90FD\u4F1A\u4E0B\u5927\u96EA",
            options: [
              "Betul\n\u771F\u7684",
              "Bluff\n\u5047\u7684"
            ],
            answer: 1
          },
          {
            q: "Chilli pan mee was created in Kuala Lumpur\n\u8FA3\u6912\u677F\u9762\u662F\u5728\u5409\u9686\u5761\u53D1\u660E\u7684",
            options: [
              "Betul\n\u771F\u7684",
              "Bluff\n\u5047\u7684"
            ],
            answer: 0
          }
        ],
        taglineZh: "\u5723\u8BDE\u5B89\u54E5\u8BB2\u7684\uFF0C\u5E94\u8BE5\u662F\u771F\u7684",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u9898\u76EE",
          "\u5728\u624B\u673A\u4E0A\u70B9\u7B54\u6848",
          "\u7B54\u5BF9\u53C8\u5FEB\uFF0C\u5206\u6570\u66F4\u9AD8"
        ],
        minutes: 2,
        ready: true,
        cat: "quiz"
      },
      {
        id: "malaysian-charades",
        name: "Santa Goes Local Charades",
        nameZh: "\u5723\u8BDE\u6BD4\u624B\u753B\u811A",
        type: "room",
        icon: "\u{1F3AD}",
        tagline: "Santa tries Malaysian life, without a sound",
        rules: [
          "One person's phone shows a secret",
          "Act it out, no talking",
          "First to shout it scores, with the actor"
        ],
        minPlayers: 4,
        tags: [
          "funny",
          "local"
        ],
        options: {
          rounds: 4,
          seconds: 60,
          judge: "host",
          needs: [],
          performer: true
        },
        content: [
          "opening a durian\n\u5F00\u69B4\u83B2",
          "pulling teh tarik\n\u62C9\u62C9\u8336",
          "stuck in a jam on Christmas Eve\n\u5E73\u5B89\u591C\u585E\u8F66",
          "playing mahjong and winning\n\u6253\u9EBB\u5C06\u8D62\u94B1",
          "fighting to pay the bill\n\u62A2\u7740\u4ED8\u94B1",
          "tossing yee sang\n\u635E\u751F",
          "eating something too spicy\n\u5403\u5230\u592A\u8FA3\u7684\u4E1C\u897F",
          "looking for parking at the mall\n\u5728\u5546\u573A\u627E\u505C\u8F66\u4F4D",
          "giving an ang pow\n\u6D3E\u7EA2\u5305",
          "doing a lion dance\n\u821E\u72EE",
          "chasing a cockroach with a slipper\n\u62FF\u62D6\u978B\u8FFD\u87D1\u8782",
          "singing at a KTV\n\u5728KTV\u5531\u6B4C",
          "Santa taking the LRT\n\u5723\u8BDE\u8001\u4EBA\u642D\u8F7B\u5FEB\u94C1",
          "haggling at the pasar malam\n\u5728\u591C\u5E02\u8BB2\u4EF7",
          "waiting for a table at dim sum\n\u7B49\u70B9\u5FC3\u7684\u4F4D\u5B50",
          "wrapping a present with no tape\n\u6CA1\u6709\u80F6\u7EB8\u4E5F\u8981\u5305\u793C\u7269",
          "taking a selfie with a Christmas tree\n\u8DDF\u5723\u8BDE\u6811\u81EA\u62CD",
          "running from the rain with laundry\n\u4E0B\u96E8\u4E86\u8D76\u5FEB\u6536\u8863\u670D"
        ],
        taglineZh: "\u5723\u8BDE\u8001\u4EBA\u4F53\u9A8C\u5927\u9A6C\u751F\u6D3B\uFF0C\u4E0D\u80FD\u51FA\u58F0",
        rulesZh: [
          "\u4E00\u4E2A\u4EBA\u7684\u624B\u673A\u4F1A\u663E\u793A\u79D8\u5BC6",
          "\u7528\u52A8\u4F5C\u6F14\uFF0C\u4E0D\u80FD\u8BF4\u8BDD",
          "\u6700\u5148\u558A\u5BF9\u7684\u4EBA\u548C\u6F14\u7684\u4EBA\u90FD\u5F97\u5206"
        ],
        minutes: 6,
        ready: true,
        cat: "act"
      },
      {
        id: "ktv-hum",
        name: "KTV Hum",
        nameZh: "\u54FC\u6B4C\u731C\u66F2",
        type: "room",
        icon: "\u{1F3A4}",
        tagline: "Hum it, no words allowed",
        rules: [
          "One person's phone shows a song",
          "Hum it, no words",
          "First to shout the title scores, with the hummer"
        ],
        minPlayers: 3,
        tags: [
          "easy",
          "music",
          "shows"
        ],
        options: {
          rounds: 4,
          seconds: 45,
          judge: "host",
          needs: [],
          performer: true
        },
        content: [
          "Jingle Bells\n\u94C3\u513F\u54CD\u53EE\u5F53",
          "Silent Night \u5E73\u5B89\u591C",
          "We Wish You a Merry Christmas\n\u5723\u8BDE\u5FEB\u4E50\u6B4C",
          "Last Christmas\n\u53BB\u5E74\u5723\u8BDE",
          "\u606D\u559C\u606D\u559C Gong Xi Gong Xi",
          "\u606D\u559C\u53D1\u8D22 Gong Xi Fa Cai",
          "\u8D22\u795E\u5230 Cai Shen Dao",
          "\u6708\u4EAE\u4EE3\u8868\u6211\u7684\u5FC3 The Moon Represents My Heart",
          "\u670B\u53CB Peng You",
          "\u6D77\u9614\u5929\u7A7A Boundless Oceans",
          "\u751C\u871C\u871C Tian Mi Mi",
          "Rasa Sayang",
          "Happy Birthday \u751F\u65E5\u6B4C",
          "\u5C0F\u82F9\u679C Little Apple",
          "\u7AE5\u5E74 Tong Nian",
          "Baby Shark\n\u9CA8\u9C7C\u5B9D\u5B9D"
        ],
        taglineZh: "\u53EA\u80FD\u54FC\uFF0C\u4E0D\u80FD\u5531\u6B4C\u8BCD",
        rulesZh: [
          "\u4E00\u4E2A\u4EBA\u7684\u624B\u673A\u4F1A\u663E\u793A\u4E00\u9996\u6B4C",
          "\u54FC\u51FA\u6765\uFF0C\u4E0D\u80FD\u6709\u6B4C\u8BCD",
          "\u6700\u5148\u558A\u5BF9\u6B4C\u540D\u7684\u4EBA\u548C\u54FC\u7684\u4EBA\u90FD\u5F97\u5206"
        ],
        minutes: 5,
        ready: true,
        cat: "music"
      },
      {
        id: "uncle-says",
        name: "Uncle Santa Says",
        nameZh: "\u5723\u8BDE\u5B89\u54E5\u5439\u6C34",
        type: "bluff",
        icon: "\u{1F9D3}",
        tagline: "Uncle knows everything, but is it true?",
        rules: [
          "Fill the blank with a believable lie",
          "Find the true answer among the lies",
          "Score for the truth and for fooling people"
        ],
        minPlayers: 3,
        tags: [
          "funny",
          "seated",
          "family",
          "local"
        ],
        options: {
          rounds: 3,
          seconds: 45
        },
        content: [
          {
            q: "The drink of soya milk and grass jelly is nicknamed ____\n\u8C46\u6D46\u52A0\u4ED9\u8349\u7684\u996E\u6599\u5916\u53F7\u53EB ____",
            truth: "Michael Jackson"
          },
          {
            q: "Before choosing Rudolph, his creator nearly named him ____\n\u9009\u201C\u9C81\u9053\u592B\u201D\u4E4B\u524D\uFF0C\u4F5C\u8005\u5DEE\u70B9\u53EB\u4ED6 ____",
            truth: "Reginald",
            truthAlt: "\u96F7\u91D1\u7EB3\u5FB7"
          },
          {
            q: "In winter, Santa's reindeer are probably all female, because they still have ____\n\u5723\u8BDE\u8001\u4EBA\u7684\u9A6F\u9E7F\u53EF\u80FD\u90FD\u662F\u6BCD\u7684\uFF0C\u56E0\u4E3A\u51AC\u5929\u5B83\u4EEC\u8FD8\u6709 ____",
            truth: "\u9E7F\u89D2",
            truthAlt: "antlers"
          },
          {
            q: 'The old word behind mistletoe means "____ on a twig"\n\u69F2\u5BC4\u751F\u7684\u82F1\u6587\u53E4\u5B57\uFF0C\u610F\u601D\u662F\u201C\u6811\u679D\u4E0A\u7684 ____\u201D',
            truth: "dung",
            truthAlt: "\u5927\u4FBF"
          },
          {
            q: "The Rafflesia, our giant flower, smells like ____\n\u6211\u4EEC\u7684\u5927\u738B\u82B1\uFF0C\u95FB\u8D77\u6765\u50CF ____",
            truth: "\u70C2\u8089",
            truthAlt: "rotten meat"
          },
          {
            q: '"Kam heong", the cooking style, means golden ____\n\u201C\u7518\u9999\u201D\u8FD9\u79CD\u716E\u6CD5\uFF0C\u5728\u82F1\u6587\u91CC\u662F\u91D1\u8272\u7684 ____',
            truth: "fragrance",
            truthAlt: "\u9999\u5473"
          },
          {
            q: "The name Kuala Lumpur comes from a river meeting and ____\n\u5409\u9686\u5761\u7684\u540D\u5B57\u6765\u81EA\u6CB3\u53E3\u548C ____",
            truth: "\u6CE5",
            truthAlt: "mud"
          },
          {
            q: "Christmas pudding is said to have started as a kind of ____\n\u5723\u8BDE\u5E03\u4E01\u636E\u8BF4\u6700\u65E9\u662F\u4E00\u79CD ____",
            truth: "soup",
            truthAlt: "\u6C64"
          },
          {
            q: "Christmas crackers were invented by a man who sold ____\n\u53D1\u660E\u5723\u8BDE\u62C9\u70AE\u7684\u4EBA\uFF0C\u672C\u6765\u662F\u5356 ____ \u7684",
            truth: "\u7CD6\u679C",
            truthAlt: "sweets"
          },
          {
            q: "The first text message ever sent said ____\n\u4E16\u754C\u4E0A\u7B2C\u4E00\u6761\u77ED\u4FE1\u5199\u7740 ____",
            truth: "Merry Christmas",
            truthAlt: "\u5723\u8BDE\u5FEB\u4E50"
          }
        ],
        taglineZh: "\u5B89\u54E5\u4EC0\u4E48\u90FD\u61C2\uFF0C\u4F46\u662F\u771F\u7684\u5417\uFF1F",
        rulesZh: [
          "\u7F16\u4E00\u4E2A\u53EF\u4FE1\u7684\u5047\u7B54\u6848",
          "\u5728\u5047\u7B54\u6848\u91CC\u627E\u51FA\u771F\u7684",
          "\u627E\u5230\u771F\u7684\u3001\u9A97\u5230\u4EBA\u90FD\u5F97\u5206"
        ],
        minutes: 5,
        ready: true,
        cat: "bluff"
      },
      {
        id: "radish-squat",
        name: "Reindeer Squat",
        nameZh: "\u9A6F\u9E7F\u8E72",
        type: "room",
        icon: "\u{1F98C}",
        tagline: "Reindeer squat, reindeer squat, then who squats?",
        rules: [
          "Teams take a name, like Santa or Durian",
          "Squat and chant, then call another team",
          "Miss your turn and your team is out"
        ],
        minPlayers: 6,
        tags: [
          "easy",
          "teams",
          "active",
          "animals"
        ],
        options: {
          rounds: 1,
          seconds: 180,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        note: "Chant: Santa squat, Santa squat, after Santa squats, Durian squats! Suggested team names: Santa, Rudolph, Durian, Teh Tarik, Lion.",
        taglineZh: "\u9A6F\u9E7F\u8E72\uFF0C\u9A6F\u9E7F\u8E72\uFF0C\u9A6F\u9E7F\u8E72\u5B8C\u8C01\u6765\u8E72\uFF1F",
        rulesZh: [
          "\u6BCF\u961F\u53D6\u540D\uFF0C\u4F8B\u5982\u5723\u8BDE\u8001\u4EBA\u6216\u69B4\u83B2",
          "\u8FB9\u8E72\u8FB9\u558A\uFF0C\u518D\u70B9\u53E6\u4E00\u961F",
          "\u63A5\u4E0D\u4E0A\uFF0C\u5168\u961F\u51FA\u5C40"
        ],
        minutes: 4,
        ready: true,
        cat: "move"
      },
      {
        id: "perfect-maggi",
        name: "Santa's Midnight Maggi",
        nameZh: "\u5723\u8BDE\u5BB5\u591C\u6CE1\u9762",
        type: "timing",
        icon: "\u{1F35C}",
        tagline: "Too short is hard, too long is soggy",
        rules: [
          "The TV tells you how many seconds",
          "Count in your head, no clock",
          "Tap when it is ready; closest wins"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "seated",
          "food",
          "local"
        ],
        options: {
          rounds: 4,
          min: 4,
          max: 12
        },
        content: [],
        taglineZh: "\u592A\u5FEB\u4F1A\u786C\uFF0C\u592A\u4E45\u4F1A\u70C2",
        rulesZh: [
          "\u7535\u89C6\u544A\u8BC9\u4F60\u8981\u51E0\u79D2",
          "\u81EA\u5DF1\u5FC3\u91CC\u6570\uFF0C\u6CA1\u6709\u65F6\u949F",
          "\u716E\u597D\u5C31\u70B9\uFF0C\u6700\u63A5\u8FD1\u7684\u8D62"
        ],
        minutes: 2,
        ready: true,
        cat: "race"
      },
      {
        id: "toilet-paper-lion",
        name: "Toilet Paper Reindeer Lion",
        nameZh: "\u5395\u7EB8\u9A6F\u9E7F\u72EE",
        type: "room",
        icon: "\u{1F981}",
        tagline: "Half lion, half Rudolph, all toilet paper",
        rules: [
          "Make teams and pick a volunteer each",
          "Wrap them as a Christmas lion",
          "They dance, then everyone votes"
        ],
        minPlayers: 6,
        tags: [
          "crazy",
          "teams",
          "active",
          "local",
          "animals"
        ],
        options: {
          rounds: 1,
          seconds: 120,
          judge: "vote",
          needs: [
            "2 toilet rolls per team\n\u6BCF\u961F 2 \u5377\u5395\u7EB8"
          ],
          performer: false
        },
        content: [],
        taglineZh: "\u4E00\u534A\u72EE\u5B50\uFF0C\u4E00\u534A\u9C81\u9053\u592B\uFF0C\u5168\u8EAB\u5395\u7EB8",
        rulesZh: [
          "\u5206\u961F\uFF0C\u6BCF\u961F\u9009\u4E00\u4E2A\u4EBA",
          "\u628A\u4ED6\u5305\u6210\u5723\u8BDE\u72EE\u5B50",
          "\u4ED6\u8981\u8DF3\u821E\uFF0C\u7136\u540E\u5927\u5BB6\u6295\u7968"
        ],
        minutes: 3,
        ready: true,
        cat: "move"
      },
      {
        id: "lion-dance-steps",
        name: "Rudolph's Lion Dance",
        nameZh: "\u9C81\u9053\u592B\u821E\u72EE",
        type: "mash",
        icon: "\u{1F981}",
        tagline: "Left, right, and freeze with the drum",
        rules: [
          "Tap left and right in turn",
          "Freeze when the drum stops",
          "First lion to the lettuce wins"
        ],
        minPlayers: 2,
        tags: [
          "competitive",
          "seated",
          "local",
          "animals"
        ],
        options: {
          seconds: 30,
          gesture: "alternate",
          redLight: true,
          runner: "\u{1F98C}"
        },
        content: [],
        taglineZh: "\u5DE6\u811A\uFF0C\u53F3\u811A\uFF0C\u8DDF\u7740\u9F13\u58F0\u505C",
        rulesZh: [
          "\u5DE6\u53F3\u8F6E\u6D41\u70B9",
          "\u9F13\u58F0\u4E00\u505C\u5C31\u522B\u52A8",
          "\u7B2C\u4E00\u4E2A\u91C7\u5230\u9752\u7684\u8D62"
        ],
        minutes: 1,
        ready: true,
        cat: "race"
      },
      {
        id: "sneak-home",
        name: "Sneak Past Mum with Presents",
        nameZh: "\u5077\u5077\u653E\u793C\u7269",
        type: "mash",
        icon: "\u{1F92B}",
        tagline: "Mum is on the sofa, eyes closed, maybe",
        rules: [
          "Tap to tiptoe to your room",
          "Freeze when Mum opens her eyes",
          "Caught moving? Back to the door"
        ],
        minPlayers: 2,
        tags: [
          "competitive",
          "seated",
          "family",
          "gifts"
        ],
        options: {
          seconds: 35,
          gesture: "tap",
          redLight: true,
          runner: "\u{1FA74}"
        },
        content: [],
        taglineZh: "\u5988\u5988\u5728\u6C99\u53D1\u4E0A\uFF0C\u773C\u775B\u597D\u50CF\u95ED\u7740",
        rulesZh: [
          "\u70B9\u624B\u673A\uFF0C\u8E2E\u811A\u8D70\u56DE\u623F\u95F4",
          "\u5988\u5988\u7741\u773C\u5C31\u4E0D\u80FD\u52A8",
          "\u88AB\u6293\u5230\uFF1F\u56DE\u5230\u95E8\u53E3"
        ],
        minutes: 1,
        ready: true,
        cat: "race"
      },
      {
        id: "satay-fan",
        name: "Satay for Santa",
        nameZh: "\u7ED9\u5723\u8BDE\u8001\u4EBA\u6247\u6C99\u7239",
        type: "mash",
        icon: "\u{1F362}",
        tagline: "Ten seconds to keep the Christmas fire alive",
        rules: [
          "Tap to fan the charcoal",
          "Go as hard as you can for 10 seconds",
          "Hottest fire wins"
        ],
        minPlayers: 2,
        tags: [
          "competitive",
          "seated",
          "food",
          "local"
        ],
        options: {
          seconds: 10,
          gesture: "tap",
          runner: "\u{1F362}"
        },
        content: [],
        taglineZh: "\u5341\u79D2\u5185\u522B\u8BA9\u5723\u8BDE\u70AD\u706B\u7184\u6389",
        rulesZh: [
          "\u70B9\u624B\u673A\u6247\u70AD\u706B",
          "\u7528\u5C3D\u5168\u529B\u6247\u5341\u79D2",
          "\u706B\u6700\u65FA\u7684\u8D62"
        ],
        minutes: 1,
        ready: true,
        cat: "race"
      },
      {
        id: "dragon-boat",
        name: "Sleigh Dragon Boat",
        nameZh: "\u96EA\u6A47\u9F99\u821F",
        type: "mash",
        icon: "\u{1F432}",
        tagline: "No snow, so the sleigh is now a boat",
        rules: [
          "Tap left and right in turn to paddle",
          "The race is long, so save some energy",
          "First boat home wins"
        ],
        minPlayers: 2,
        tags: [
          "competitive",
          "seated",
          "animals"
        ],
        options: {
          seconds: 45,
          gesture: "alternate",
          runner: "\u{1F6F7}"
        },
        content: [],
        taglineZh: "\u6CA1\u6709\u96EA\uFF0C\u96EA\u6A47\u53EA\u597D\u53D8\u6210\u8239",
        rulesZh: [
          "\u5DE6\u53F3\u8F6E\u6D41\u70B9\u6765\u5212\u8239",
          "\u8DEF\u5F88\u957F\uFF0C\u7559\u70B9\u529B\u6C14",
          "\u7B2C\u4E00\u8258\u5230\u7684\u8D62"
        ],
        minutes: 1,
        ready: true,
        cat: "race"
      },
      {
        id: "rudolph-in-the-jam",
        name: "Rudolph in the Jam",
        nameZh: "\u9A6F\u9E7F\u585E\u8F66",
        type: "mash",
        icon: "\u{1F98C}",
        tagline: "Move, stop, move, stop, just like Federal Highway",
        rules: [
          "Shake your phone to move",
          "Stop when the light turns red",
          "Moving on red sends you back"
        ],
        minPlayers: 2,
        tags: [
          "competitive",
          "seated",
          "animals"
        ],
        options: {
          seconds: 30,
          gesture: "shake",
          redLight: true,
          runner: "\u{1F98C}"
        },
        content: [],
        taglineZh: "\u8D70\u8D70\u505C\u505C\uFF0C\u5C31\u50CF\u8054\u90A6\u5927\u9053",
        rulesZh: [
          "\u6447\u624B\u673A\u524D\u8FDB",
          "\u7EA2\u706F\u5C31\u505C",
          "\u7EA2\u706F\u8FD8\u52A8\u5C31\u8981\u540E\u9000"
        ],
        minutes: 1,
        ready: true,
        cat: "race"
      },
      {
        id: "which-state",
        name: "Santa's Broken GPS",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u8FF7\u8DEF\u4E86",
        type: "choice",
        icon: "\u{1F5FA}\uFE0F",
        tagline: "Where in Malaysia did he land?",
        rules: [
          "Read it on the TV",
          "Tap your answer on the phone",
          "Faster right answers score more"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "calm",
          "seated",
          "local"
        ],
        options: {
          rounds: 6,
          seconds: 15
        },
        content: [
          {
            q: "Kek Lok Si temple\n\u6781\u4E50\u5BFA",
            options: [
              "Perak\n\u9739\u96F3",
              "Melaka\n\u9A6C\u516D\u7532",
              "Penang\n\u69DF\u57CE",
              "Kedah\n\u5409\u6253"
            ],
            answer: 2
          },
          {
            q: "Jonker Street\n\u9E21\u573A\u8857",
            options: [
              "Melaka\n\u9A6C\u516D\u7532",
              "Johor\n\u67D4\u4F5B",
              "Selangor\n\u96EA\u5170\u83AA",
              "Penang\n\u69DF\u57CE"
            ],
            answer: 0
          },
          {
            q: "Concubine Lane and white coffee\n\u4E8C\u5976\u5DF7\u548C\u767D\u5496\u5561",
            options: [
              "Kedah\n\u5409\u6253",
              "Perlis\n\u73BB\u7483\u5E02",
              "Pahang\n\u5F6D\u4EA8",
              "Perak\n\u9739\u96F3"
            ],
            answer: 3
          },
          {
            q: "Legoland\n\u4E50\u9AD8\u4E50\u56ED",
            options: [
              "Johor\n\u67D4\u4F5B",
              "Selangor\n\u96EA\u5170\u83AA",
              "Sabah\n\u6C99\u5DF4",
              "Melaka\n\u9A6C\u516D\u7532"
            ],
            answer: 0
          },
          {
            q: "Langkawi\n\u6D6E\u7F57\u4EA4\u6021",
            options: [
              "Terengganu\n\u767B\u5609\u697C",
              "Penang\n\u69DF\u57CE",
              "Pahang\n\u5F6D\u4EA8",
              "Kedah\n\u5409\u6253"
            ],
            answer: 3
          },
          {
            q: "Genting Highlands resort and Cameron Highlands\n\u4E91\u9876\u548C\u91D1\u9A6C\u4ED1",
            options: [
              "Pahang\n\u5F6D\u4EA8",
              "Sarawak\n\u7802\u62C9\u8D8A",
              "Negeri Sembilan\n\u68EE\u7F8E\u5170",
              "Kelantan\n\u5409\u5170\u4E39"
            ],
            answer: 0
          },
          {
            q: "Batu Caves\n\u9ED1\u98CE\u6D1E",
            options: [
              "Selangor\n\u96EA\u5170\u83AA",
              "Sabah\n\u6C99\u5DF4",
              "Johor\n\u67D4\u4F5B",
              "Perak\n\u9739\u96F3"
            ],
            answer: 0
          },
          {
            q: "Mount Kinabalu\n\u795E\u5C71",
            options: [
              "Sarawak\n\u7802\u62C9\u8D8A",
              "Sabah\n\u6C99\u5DF4",
              "Pahang\n\u5F6D\u4EA8",
              "Kelantan\n\u5409\u5170\u4E39"
            ],
            answer: 1
          },
          {
            q: "Seremban siew pau\n\u8299\u84C9\u70E7\u5305",
            options: [
              "Johor\n\u67D4\u4F5B",
              "Melaka\n\u9A6C\u516D\u7532",
              "Perak\n\u9739\u96F3",
              "Negeri Sembilan\n\u68EE\u7F8E\u5170"
            ],
            answer: 3
          },
          {
            q: "Gunung Mulu caves\n\u59C6\u9C81\u5C71\u6D1E",
            options: [
              "Terengganu\n\u767B\u5609\u697C",
              "Sarawak\n\u7802\u62C9\u8D8A",
              "Sabah\n\u6C99\u5DF4",
              "Kedah\n\u5409\u6253"
            ],
            answer: 1
          },
          {
            q: "The Perhentian Islands\n\u505C\u6CCA\u5C9B",
            options: [
              "Terengganu\n\u767B\u5609\u697C",
              "Perlis\n\u73BB\u7483\u5E02",
              "Penang\n\u69DF\u57CE",
              "Johor\n\u67D4\u4F5B"
            ],
            answer: 0
          },
          {
            q: "Klang bak kut teh\n\u5DF4\u751F\u8089\u9AA8\u8336",
            options: [
              "Negeri Sembilan\n\u68EE\u7F8E\u5170",
              "Penang\n\u69DF\u57CE",
              "Sarawak\n\u7802\u62C9\u8D8A",
              "Selangor\n\u96EA\u5170\u83AA"
            ],
            answer: 3
          }
        ],
        taglineZh: "\u4ED6\u5230\u5E95\u964D\u843D\u5728\u5927\u9A6C\u54EA\u91CC\uFF1F",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u9898\u76EE",
          "\u5728\u624B\u673A\u4E0A\u70B9\u7B54\u6848",
          "\u7B54\u5BF9\u53C8\u5FEB\uFF0C\u5206\u6570\u66F4\u9AD8"
        ],
        minutes: 3,
        ready: true,
        cat: "quiz"
      },
      {
        id: "slang-decoder",
        name: "Teach Santa Our Slang",
        nameZh: "\u6559\u5723\u8BDE\u8001\u4EBA\u8BB2\u5927\u9A6C\u8BDD",
        type: "choice",
        icon: "\u{1F5EF}\uFE0F",
        tagline: "Santa wants to sound local",
        rules: [
          "Read it on the TV",
          "Tap your answer on the phone",
          "Faster right answers score more"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "seated",
          "local"
        ],
        options: {
          rounds: 6,
          seconds: 15
        },
        content: [
          {
            q: "What does it mean? \u4EC0\u4E48\u610F\u601D\uFF1F\nBo jio!",
            options: [
              "Hurry up!\n\u5FEB\u4E00\u70B9\uFF01",
              "No money!\n\u6CA1\u6709\u94B1\uFF01",
              "You didn't invite me!\n\u4F60\u6CA1\u6709\u9080\u6211\uFF01",
              "So spicy!\n\u597D\u8FA3\uFF01"
            ],
            answer: 2
          },
          {
            q: "What does it mean? \u4EC0\u4E48\u610F\u601D\uFF1F\nFong fei kei",
            options: [
              "To cancel on someone last minute\n\u4E34\u65F6\u653E\u4EBA\u5BB6\u9E3D\u5B50",
              "To fly overseas\n\u98DE\u53BB\u56FD\u5916",
              "To drive fast\n\u5F00\u5FEB\u8F66",
              "To play kites\n\u653E\u98CE\u7B5D"
            ],
            answer: 0
          },
          {
            q: "What does it mean? \u4EC0\u4E48\u610F\u601D\uFF1F\nGostan",
            options: [
              "Stop here\n\u505C\u5728\u8FD9\u91CC",
              "Speed up\n\u52A0\u901F",
              "Turn left\n\u8F6C\u5DE6",
              "Reverse the car\n\u5012\u8F66"
            ],
            answer: 3
          },
          {
            q: "What does it mean? \u4EC0\u4E48\u610F\u601D\uFF1F\nTapau",
            options: [
              "Pack it to take away\n\u6253\u5305\u5E26\u8D70",
              "Eat it here\n\u5728\u8FD9\u91CC\u5403",
              "Throw it away\n\u4E22\u6389",
              "Share it\n\u5206\u7740\u5403"
            ],
            answer: 0
          },
          {
            q: "What does it mean? \u4EC0\u4E48\u610F\u601D\uFF1F\nCincai",
            options: [
              "Very expensive\n\u5F88\u8D35",
              "Be careful\n\u5C0F\u5FC3",
              "Very pretty\n\u5F88\u6F02\u4EAE",
              "Anything also can\n\u968F\u4FBF\uFF0C\u4EC0\u4E48\u90FD\u53EF\u4EE5"
            ],
            answer: 3
          },
          {
            q: "What does it mean? \u4EC0\u4E48\u610F\u601D\uFF1F\nPotong stim",
            options: [
              "Spoil the mood\n\u626B\u5174",
              "Turn off the light\n\u5173\u706F",
              "Steam the fish\n\u84B8\u9C7C",
              "Cut the cake\n\u5207\u86CB\u7CD5"
            ],
            answer: 0
          },
          {
            q: "What does it mean? \u4EC0\u4E48\u610F\u601D\uFF1F\nBelanja",
            options: [
              "To treat someone\n\u8BF7\u5BA2",
              "To complain\n\u6295\u8BC9",
              "To queue\n\u6392\u961F",
              "To borrow money\n\u501F\u94B1"
            ],
            answer: 0
          },
          {
            q: "What does it mean? \u4EC0\u4E48\u610F\u601D\uFF1F\nPokai",
            options: [
              "Full, cannot eat\n\u5403\u592A\u9971",
              "Broke, no money\n\u7834\u4EA7\uFF0C\u6CA1\u94B1",
              "Sleepy\n\u60F3\u7761\u89C9",
              "Lucky\n\u5E78\u8FD0"
            ],
            answer: 1
          },
          {
            q: "What does it mean? \u4EC0\u4E48\u610F\u601D\uFF1F\nKantoi",
            options: [
              "Lost the way\n\u8FF7\u8DEF",
              "Very tasty\n\u5F88\u597D\u5403",
              "Finished early\n\u63D0\u65E9\u505A\u5B8C",
              "Caught red-handed\n\u5F53\u573A\u88AB\u6293\u5230"
            ],
            answer: 3
          },
          {
            q: "What does it mean? \u4EC0\u4E48\u610F\u601D\uFF1F\nNgam-ngam",
            options: [
              "Too much\n\u592A\u591A",
              "Just nice, just right\n\u521A\u521A\u597D",
              "Not enough\n\u4E0D\u591F",
              "Never mind\n\u6CA1\u5173\u7CFB"
            ],
            answer: 1
          },
          {
            q: "What does it mean? \u4EC0\u4E48\u610F\u601D\uFF1F\nSyok",
            options: [
              "Feels great\n\u5F88\u723D",
              "So shy\n\u5F88\u5BB3\u7F9E",
              "Too slow\n\u592A\u6162",
              "Feels sick\n\u4E0D\u8212\u670D"
            ],
            answer: 0
          },
          {
            q: "What does it mean? \u4EC0\u4E48\u610F\u601D\uFF1F\nPaiseh",
            options: [
              "Hungry\n\u809A\u5B50\u997F",
              "Angry\n\u751F\u6C14",
              "Rich\n\u6709\u94B1",
              "Embarrassed, shy\n\u4E0D\u597D\u610F\u601D"
            ],
            answer: 3
          }
        ],
        taglineZh: "\u5723\u8BDE\u8001\u4EBA\u60F3\u8BB2\u5F97\u50CF\u672C\u5730\u4EBA",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u9898\u76EE",
          "\u5728\u624B\u673A\u4E0A\u70B9\u7B54\u6848",
          "\u7B54\u5BF9\u53C8\u5FEB\uFF0C\u5206\u6570\u66F4\u9AD8"
        ],
        minutes: 3,
        ready: true,
        cat: "quiz"
      },
      {
        id: "dialect-duel",
        name: "Grandma Teaches Santa",
        nameZh: "\u963F\u5B37\u6559\u65B9\u8A00",
        type: "choice",
        icon: "\u{1F5E3}\uFE0F",
        tagline: "Grandma would get full marks",
        rules: [
          "Read it on the TV",
          "Tap your answer on the phone",
          "Faster right answers score more"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "calm",
          "seated",
          "family",
          "local"
        ],
        options: {
          rounds: 6,
          seconds: 15
        },
        content: [
          {
            q: '"Chiak pa bueh?" (Hokkien \u798F\u5EFA\u8BDD)',
            options: [
              "Where are you going?\n\u4F60\u8981\u53BB\u54EA\u91CC\uFF1F",
              "How old are you?\n\u4F60\u51E0\u5C81\uFF1F",
              "Have you eaten?\n\u5403\u9971\u4E86\u5417\uFF1F",
              "Are you tired?\n\u4F60\u7D2F\u5417\uFF1F"
            ],
            answer: 2
          },
          {
            q: '"Kam siah" (Hokkien \u798F\u5EFA\u8BDD)',
            options: [
              "Thank you\n\u8C22\u8C22",
              "Sorry\n\u5BF9\u4E0D\u8D77",
              "Delicious\n\u597D\u5403",
              "Goodbye\n\u518D\u89C1"
            ],
            answer: 0
          },
          {
            q: '"Sik jor fan mei?" (Cantonese \u5E7F\u4E1C\u8BDD)',
            options: [
              "What time is it?\n\u51E0\u70B9\u4E86\uFF1F",
              "Is it raining?\n\u4E0B\u96E8\u4E86\u5417\uFF1F",
              "Did you sleep?\n\u4F60\u7761\u4E86\u5417\uFF1F",
              "Have you eaten?\n\u5403\u9971\u4E86\u5417\uFF1F"
            ],
            answer: 3
          },
          {
            q: '"Yam cha" (Cantonese \u5E7F\u4E1C\u8BDD)',
            options: [
              "Drink tea, usually with dim sum\n\u559D\u8336\u5403\u70B9\u5FC3",
              "Play cards\n\u6253\u724C",
              "Wash dishes\n\u6D17\u7897",
              "Go shopping\n\u53BB\u901B\u8857"
            ],
            answer: 0
          },
          {
            q: '"Jialat" (Hokkien \u798F\u5EFA\u8BDD)',
            options: [
              "Very happy\n\u5F88\u5F00\u5FC3",
              "Too early\n\u592A\u65E9",
              "Very cheap\n\u5F88\u4FBF\u5B9C",
              "In big trouble\n\u60E8\u4E86"
            ],
            answer: 3
          },
          {
            q: '"Kiasu" (Hokkien \u798F\u5EFA\u8BDD)',
            options: [
              "Afraid to lose out\n\u6015\u8F93",
              "Good at maths\n\u6570\u5B66\u5F88\u597D",
              "Love to sleep\n\u7231\u7761\u89C9",
              "Afraid of ghosts\n\u6015\u9B3C"
            ],
            answer: 0
          },
          {
            q: '"Mm goi" (Cantonese \u5E7F\u4E1C\u8BDD)',
            options: [
              "Thanks, or excuse me\n\u8C22\u8C22\uFF0C\u6216\u9EBB\u70E6\u4F60",
              "See you\n\u518D\u89C1",
              "Too noisy\n\u592A\u5435\u4E86",
              "I am full\n\u6211\u9971\u4E86"
            ],
            answer: 0
          },
          {
            q: '"Sien" (Hokkien \u798F\u5EFA\u8BDD)',
            options: [
              "Excited\n\u5174\u594B",
              "Bored, fed up\n\u5F88\u95F7\uFF0C\u5F88\u70E6",
              "Clever\n\u806A\u660E",
              "Hungry\n\u809A\u5B50\u997F"
            ],
            answer: 1
          },
          {
            q: '"Ho liao" (Hokkien \u798F\u5EFA\u8BDD)',
            options: [
              "Loud noise\n\u5F88\u5927\u58F0",
              "Bad idea\n\u574F\u4E3B\u610F",
              "Old car\n\u65E7\u8F66",
              "Good stuff\n\u597D\u6599"
            ],
            answer: 3
          },
          {
            q: '"Dor jeh" (Cantonese \u5E7F\u4E1C\u8BDD)',
            options: [
              "Congratulations\n\u606D\u559C",
              "Thank you for the gift\n\u8C22\u8C22\u4F60\u7684\u793C\u7269",
              "You owe me\n\u4F60\u6B20\u6211",
              "Come again\n\u4E0B\u6B21\u518D\u6765"
            ],
            answer: 1
          },
          {
            q: '"Huat ah!" (Hokkien \u798F\u5EFA\u8BDD)',
            options: [
              "Prosper! Get rich!\n\u53D1\u8D22\uFF01",
              "Good night!\n\u665A\u5B89\uFF01",
              "Hurry up!\n\u5FEB\u4E00\u70B9\uFF01",
              "Watch out!\n\u5C0F\u5FC3\uFF01"
            ],
            answer: 0
          },
          {
            q: '"Lei ho leng" (Cantonese \u5E7F\u4E1C\u8BDD)',
            options: [
              "You are loud\n\u4F60\u5F88\u5927\u58F0",
              "You are late\n\u4F60\u8FDF\u5230\u4E86",
              "You are lucky\n\u4F60\u5F88\u5E78\u8FD0",
              "You look great\n\u4F60\u5F88\u6F02\u4EAE"
            ],
            answer: 3
          }
        ],
        taglineZh: "\u963F\u5B37\u4E00\u5B9A\u6EE1\u5206",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u9898\u76EE",
          "\u5728\u624B\u673A\u4E0A\u70B9\u7B54\u6848",
          "\u7B54\u5BF9\u53C8\u5FEB\uFF0C\u5206\u6570\u66F4\u9AD8"
        ],
        minutes: 3,
        ready: true,
        cat: "quiz"
      },
      {
        id: "odd-one-out-lah",
        name: "Odd Bauble Out",
        nameZh: "\u627E\u4E0D\u540C\u5723\u8BDE\u7403",
        type: "choice",
        icon: "\u{1F50D}",
        tagline: "Three belong on the tree, one does not",
        rules: [
          "Read it on the TV",
          "Tap your answer on the phone",
          "Faster right answers score more"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "calm",
          "seated",
          "local"
        ],
        options: {
          rounds: 6,
          seconds: 15
        },
        content: [
          {
            q: "Which is the odd one out?\n\u54EA\u4E00\u4E2A\u4E0D\u540C\u7C7B\uFF1F",
            options: [
              "Laksa\n\u53FB\u6C99",
              "Satay\n\u6C99\u7239",
              "Tacos\n\u58A8\u897F\u54E5\u5377\u997C",
              "Nasi lemak\n\u6930\u6D46\u996D"
            ],
            answer: 2,
            note: "The rest are Malaysian favourites.\n\u5176\u4ED6\u90FD\u662F\u5927\u9A6C\u7F8E\u98DF\u3002"
          },
          {
            q: "Which is the odd one out?\n\u54EA\u4E00\u4E2A\u4E0D\u540C\u7C7B\uFF1F",
            options: [
              "Cat\n\u732B",
              "Rabbit\n\u5154",
              "Rooster\n\u9E21",
              "Ox\n\u725B"
            ],
            answer: 0,
            note: "There is no cat in the Chinese zodiac.\n\u5341\u4E8C\u751F\u8096\u6CA1\u6709\u732B\u3002"
          },
          {
            q: "Which is the odd one out?\n\u54EA\u4E00\u4E2A\u4E0D\u540C\u7C7B\uFF1F",
            options: [
              "Penang\n\u69DF\u57CE",
              "Tioman\n\u5201\u66FC\u5C9B",
              "Langkawi\n\u6D6E\u7F57\u4EA4\u6021",
              "Phuket\n\u666E\u5409\u5C9B"
            ],
            answer: 3,
            note: "Phuket is in Thailand.\n\u666E\u5409\u5C9B\u5728\u6CF0\u56FD\u3002"
          },
          {
            q: "Which is the odd one out?\n\u54EA\u4E00\u4E2A\u4E0D\u540C\u7C7B\uFF1F",
            options: [
              "Flasher",
              "Dasher",
              "Blitzen",
              "Dancer"
            ],
            answer: 0,
            note: "The rest pull Santa's sleigh.\n\u5176\u4ED6\u90FD\u5E2E\u5723\u8BDE\u8001\u4EBA\u62C9\u96EA\u6A47\u3002"
          },
          {
            q: "Which is the odd one out?\n\u54EA\u4E00\u4E2A\u4E0D\u540C\u7C7B\uFF1F",
            options: [
              "Curry mee\n\u5496\u55B1\u9762",
              "Wantan mee\n\u4E91\u541E\u9762",
              "Pan mee\n\u677F\u9762",
              "Cendol\n\u714E\u854A"
            ],
            answer: 3,
            note: "No noodles in cendol.\n\u714E\u854A\u6CA1\u6709\u9762\u3002"
          },
          {
            q: "Which is the odd one out?\n\u54EA\u4E00\u4E2A\u4E0D\u540C\u7C7B\uFF1F",
            options: [
              "Mooncake\n\u6708\u997C",
              "Lion dance\n\u821E\u72EE",
              "Yee sang\n\u9C7C\u751F",
              "Ang pow\n\u7EA2\u5305"
            ],
            answer: 0,
            note: "The rest belong to Chinese New Year.\n\u5176\u4ED6\u90FD\u662F\u519C\u5386\u65B0\u5E74\u7684\u3002"
          },
          {
            q: "Which is the odd one out?\n\u54EA\u4E00\u4E2A\u4E0D\u540C\u7C7B\uFF1F",
            options: [
              "Dart\n\u98DE\u9556",
              "Kong\n\u6760",
              "Chow\n\u5403",
              "Pong\n\u78B0"
            ],
            answer: 0,
            note: "The rest are mahjong calls.\n\u5176\u4ED6\u90FD\u662F\u9EBB\u5C06\u7684\u53EB\u724C\u3002"
          },
          {
            q: "Which is the odd one out?\n\u54EA\u4E00\u4E2A\u4E0D\u540C\u7C7B\uFF1F",
            options: [
              "LRT",
              "MyVi",
              "MRT",
              "KTM"
            ],
            answer: 1,
            note: "The rest are trains.\n\u5176\u4ED6\u90FD\u662F\u706B\u8F66\u3002"
          },
          {
            q: "Which is the odd one out?\n\u54EA\u4E00\u4E2A\u4E0D\u540C\u7C7B\uFF1F",
            options: [
              "Characters\n\u4E07\u5B50",
              "Bamboo\n\u7D22\u5B50",
              "Dots\n\u7B52\u5B50",
              "Rose\n\u73AB\u7470"
            ],
            answer: 3,
            note: "The rest are mahjong suits.\n\u5176\u4ED6\u90FD\u662F\u9EBB\u5C06\u7684\u82B1\u8272\u3002"
          },
          {
            q: "Which is the odd one out?\n\u54EA\u4E00\u4E2A\u4E0D\u540C\u7C7B\uFF1F",
            options: [
              "Mandarin orange\n\u67D1",
              "Tinsel\n\u5723\u8BDE\u5F69\u5E26",
              "Pomelo\n\u67DA\u5B50",
              "Pineapple\n\u9EC4\u68A8"
            ],
            answer: 1,
            note: "You cannot eat tinsel. Please.\n\u5F69\u5E26\u4E0D\u80FD\u5403,\u62DC\u6258\u3002"
          },
          {
            q: "Which is the odd one out?\n\u54EA\u4E00\u4E2A\u4E0D\u540C\u7C7B\uFF1F",
            options: [
              "Singapore\n\u65B0\u52A0\u5761",
              "Muar\n\u9EBB\u5761",
              "Taiping\n\u592A\u5E73",
              "Ipoh\n\u6021\u4FDD"
            ],
            answer: 0,
            note: "The rest are Malaysian towns.\n\u5176\u4ED6\u90FD\u662F\u5927\u9A6C\u7684\u5730\u65B9\u3002"
          },
          {
            q: "Which is the odd one out?\n\u54EA\u4E00\u4E2A\u4E0D\u540C\u7C7B\uFF1F",
            options: [
              "Stephen Chow\n\u5468\u661F\u9A70",
              "Jackie Chan\n\u6210\u9F99",
              "Andy Lau\n\u5218\u5FB7\u534E",
              "Jay Chou\n\u5468\u6770\u4F26"
            ],
            answer: 3,
            note: "Jay is from Taiwan, the rest from Hong Kong.\n\u5468\u6770\u4F26\u662F\u53F0\u6E7E\u7684,\u5176\u4ED6\u90FD\u662F\u9999\u6E2F\u7684\u3002"
          }
        ],
        taglineZh: "\u4E09\u4E2A\u662F\u4E00\u4F19\u7684\uFF0C\u4E00\u4E2A\u4E0D\u662F",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u9898\u76EE",
          "\u5728\u624B\u673A\u4E0A\u70B9\u7B54\u6848",
          "\u7B54\u5BF9\u53C8\u5FEB\uFF0C\u5206\u6570\u66F4\u9AD8"
        ],
        minutes: 3,
        ready: true,
        cat: "quiz"
      },
      {
        id: "zodiac-party",
        name: "Rudolph and the Zodiac",
        nameZh: "\u9C81\u9053\u592B\u60F3\u5F53\u751F\u8096",
        type: "choice",
        icon: "\u{1F434}",
        tagline: "Rudolph wants to be animal number thirteen",
        rules: [
          "Read it on the TV",
          "Tap your answer on the phone",
          "Faster right answers score more"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "calm",
          "seated",
          "animals"
        ],
        options: {
          rounds: 6,
          seconds: 15
        },
        content: [
          {
            q: "Which animal comes first in the zodiac?\n\u5341\u4E8C\u751F\u8096\u6392\u7B2C\u4E00\u7684\u662F\uFF1F",
            options: [
              "Ox\n\u725B",
              "Tiger\n\u864E",
              "Rat\n\u9F20",
              "Dragon\n\u9F99"
            ],
            answer: 2
          },
          {
            q: "Which animal comes last in the zodiac?\n\u5341\u4E8C\u751F\u8096\u6392\u6700\u540E\u7684\u662F\uFF1F",
            options: [
              "Pig\n\u732A",
              "Dog\n\u72D7",
              "Monkey\n\u7334",
              "Rooster\n\u9E21"
            ],
            answer: 0
          },
          {
            q: "2026 is mostly the year of the...\n2026 \u5E74\u5927\u90E8\u5206\u662F\u4EC0\u4E48\u5E74\uFF1F",
            options: [
              "Goat\n\u7F8A",
              "Dragon\n\u9F99",
              "Snake\n\u86C7",
              "Horse\n\u9A6C"
            ],
            answer: 3
          },
          {
            q: "Which animal's year starts in February 2027?\n2027 \u5E74 2 \u6708\u5F00\u59CB\u662F\u4EC0\u4E48\u5E74\uFF1F",
            options: [
              "Goat\n\u7F8A",
              "Monkey\n\u7334",
              "Rooster\n\u9E21",
              "Horse\n\u9A6C"
            ],
            answer: 0
          },
          {
            q: "Someone born in mid 2000 is a...\n2000 \u5E74\u5E74\u4E2D\u51FA\u751F\u7684\u4EBA\u5C5E\u4EC0\u4E48\uFF1F",
            options: [
              "Rabbit\n\u5154",
              "Tiger\n\u864E",
              "Snake\n\u86C7",
              "Dragon\n\u9F99"
            ],
            answer: 3
          },
          {
            q: "Someone born in mid 1990 is a...\n1990 \u5E74\u5E74\u4E2D\u51FA\u751F\u7684\u4EBA\u5C5E\u4EC0\u4E48\uFF1F",
            options: [
              "Horse\n\u9A6C",
              "Monkey\n\u7334",
              "Snake\n\u86C7",
              "Goat\n\u7F8A"
            ],
            answer: 0
          },
          {
            q: "Someone born in mid 1997 is an or a...\n1997 \u5E74\u5E74\u4E2D\u51FA\u751F\u7684\u4EBA\u5C5E\u4EC0\u4E48\uFF1F",
            options: [
              "Ox\n\u725B",
              "Pig\n\u732A",
              "Tiger\n\u864E",
              "Rat\n\u9F20"
            ],
            answer: 0
          },
          {
            q: "Which zodiac animal is not real?\n\u54EA\u4E00\u4E2A\u751F\u8096\u4E0D\u662F\u771F\u7684\u52A8\u7269\uFF1F",
            options: [
              "Tiger\n\u864E",
              "Dragon\n\u9F99",
              "Snake\n\u86C7",
              "Monkey\n\u7334"
            ],
            answer: 1
          },
          {
            q: "How many years until your animal comes back?\n\u8981\u51E0\u5E74\u624D\u4F1A\u518D\u8F6E\u5230\u4F60\u7684\u751F\u8096\uFF1F",
            options: [
              "60",
              "10",
              "8",
              "12"
            ],
            answer: 3
          },
          {
            q: "Which of these is NOT in the zodiac?\n\u54EA\u4E00\u4E2A\u4E0D\u5728\u5341\u4E8C\u751F\u8096\u91CC\uFF1F",
            options: [
              "Rabbit\n\u5154",
              "Reindeer\n\u9A6F\u9E7F",
              "Goat\n\u7F8A",
              "Monkey\n\u7334"
            ],
            answer: 1
          },
          {
            q: "Which animal comes right after the Tiger?\n\u8001\u864E\u540E\u9762\u662F\u54EA\u4E2A\u751F\u8096\uFF1F",
            options: [
              "Rabbit\n\u5154",
              "Rat\n\u9F20",
              "Ox\n\u725B",
              "Dragon\n\u9F99"
            ],
            answer: 0
          },
          {
            q: "Someone born in mid 1988 is a...\n1988 \u5E74\u5E74\u4E2D\u51FA\u751F\u7684\u4EBA\u5C5E\u4EC0\u4E48\uFF1F",
            options: [
              "Rabbit\n\u5154",
              "Snake\n\u86C7",
              "Horse\n\u9A6C",
              "Dragon\n\u9F99"
            ],
            answer: 3
          }
        ],
        taglineZh: "\u9C81\u9053\u592B\u60F3\u5F53\u7B2C\u5341\u4E09\u4E2A\u751F\u8096",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u9898\u76EE",
          "\u5728\u624B\u673A\u4E0A\u70B9\u7B54\u6848",
          "\u7B54\u5BF9\u53C8\u5FEB\uFF0C\u5206\u6570\u66F4\u9AD8"
        ],
        minutes: 3,
        ready: true,
        cat: "quiz"
      },
      {
        id: "santas-change",
        name: "Santa's Change",
        nameZh: "\u5723\u8BDE\u8001\u677F\u627E\u94B1",
        type: "choice",
        icon: "\u{1F4B5}",
        tagline: "Quick maths, the Christmas queue is long",
        rules: [
          "Read it on the TV",
          "Tap your answer on the phone",
          "Faster right answers score more"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "seated",
          "money"
        ],
        options: {
          rounds: 5,
          seconds: 15
        },
        content: [
          {
            q: "Santa buys 3 teh tarik at RM2.50 each. How much?\n\u5723\u8BDE\u8001\u4EBA\u4E70 3 \u676F\u62C9\u8336\uFF0C\u6BCF\u676F RM2.50\u3002\u4E00\u5171\u591A\u5C11\uFF1F",
            options: [
              "RM6.50",
              "RM8.00",
              "RM7.50",
              "RM7.00"
            ],
            answer: 2
          },
          {
            q: "A bill of RM88 is split by 4 friends. How much each?\n\u8D26\u5355 RM88,4 \u4E2A\u670B\u53CB\u5E73\u5206\u3002\u6BCF\u4EBA\u591A\u5C11\uFF1F",
            options: [
              "RM22",
              "RM24",
              "RM21",
              "RM20"
            ],
            answer: 0
          },
          {
            q: "20 sticks of satay, 4 people, share fairly. How many each?\n20 \u652F\u6C99\u7239\uFF0C4 \u4E2A\u4EBA\u5E73\u5206\u3002\u6BCF\u4EBA\u51E0\u652F\uFF1F",
            options: [
              "6",
              "10",
              "4",
              "5"
            ],
            answer: 3
          },
          {
            q: "You pay RM50 for a RM37 dinner. How much change?\n\u665A\u9910 RM37,\u4ED8 RM50\u3002\u627E\u591A\u5C11\uFF1F",
            options: [
              "RM13",
              "RM23",
              "RM17",
              "RM12"
            ],
            answer: 0
          },
          {
            q: "6 ang pows of RM8 each. Total?\n6 \u4E2A\u7EA2\u5305\uFF0C\u6BCF\u4E2A RM8\u3002\u4E00\u5171\u591A\u5C11\uFF1F",
            options: [
              "RM42",
              "RM68",
              "RM56",
              "RM48"
            ],
            answer: 3
          },
          {
            q: "A RM120 jacket is 50% off at the Christmas sale. Price?\n\u5916\u5957 RM120,\u5723\u8BDE\u5927\u51CF\u4EF7\u4E94\u6298\u3002\u591A\u5C11\u94B1\uFF1F",
            options: [
              "RM60",
              "RM100",
              "RM50",
              "RM70"
            ],
            answer: 0
          },
          {
            q: "Parking is RM3 for the first hour, RM2 after that. 4 hours?\n\u505C\u8F66\u7B2C\u4E00\u5C0F\u65F6 RM3,\u4E4B\u540E\u6BCF\u5C0F\u65F6 RM2\u3002\u505C 4 \u5C0F\u65F6\u591A\u5C11\uFF1F",
            options: [
              "RM9",
              "RM10",
              "RM12",
              "RM8"
            ],
            answer: 0
          },
          {
            q: "5 friends eat 3 pieces of dim sum each. How many pieces?\n5 \u4E2A\u670B\u53CB\uFF0C\u6BCF\u4EBA\u5403 3 \u7C92\u70B9\u5FC3\u3002\u4E00\u5171\u51E0\u7C92\uFF1F",
            options: [
              "12",
              "15",
              "18",
              "8"
            ],
            answer: 1
          },
          {
            q: "RM10 for 4 curry puffs. How much for 6?\n4 \u4E2A\u5496\u55B1\u89D2 RM10\u30026 \u4E2A\u591A\u5C11\uFF1F",
            options: [
              "RM16",
              "RM12",
              "RM14",
              "RM15"
            ],
            answer: 3
          },
          {
            q: "9 reindeer each eat 2 roti canai. How many roti?\n9 \u53EA\u9A6F\u9E7F\uFF0C\u6BCF\u53EA\u5403 2 \u7247\u714E\u997C\u3002\u4E00\u5171\u51E0\u7247\uFF1F",
            options: [
              "11",
              "18",
              "16",
              "20"
            ],
            answer: 1
          }
        ],
        taglineZh: "\u7B97\u5FEB\u70B9\uFF0C\u5723\u8BDE\u961F\u4F0D\u5F88\u957F",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u9898\u76EE",
          "\u5728\u624B\u673A\u4E0A\u70B9\u7B54\u6848",
          "\u7B54\u5BF9\u53C8\u5FEB\uFF0C\u5206\u6570\u66F4\u9AD8"
        ],
        minutes: 2,
        ready: true,
        cat: "quiz"
      },
      {
        id: "who-sang-it",
        name: "Who Sang It?",
        nameZh: "\u8FD9\u9996\u6B4C\u8C01\u5531",
        type: "choice",
        icon: "\u{1F3A7}",
        tagline: "KTV kings and queens, this is your round",
        rules: [
          "Read it on the TV",
          "Tap your answer on the phone",
          "Faster right answers score more"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "easy",
          "music",
          "seated",
          "shows"
        ],
        options: {
          rounds: 6,
          seconds: 15
        },
        content: [
          {
            q: "\u9752\u82B1\u74F7 Blue and White Porcelain",
            options: [
              "JJ Lin \u6797\u4FCA\u6770",
              "Eason Chan \u9648\u5955\u8FC5",
              "Jay Chou \u5468\u6770\u4F26",
              "Leehom Wang \u738B\u529B\u5B8F"
            ],
            answer: 2
          },
          {
            q: "\u6708\u4EAE\u4EE3\u8868\u6211\u7684\u5FC3 The Moon Represents My Heart",
            options: [
              "Teresa Teng \u9093\u4E3D\u541B",
              "Faye Wong \u738B\u83F2",
              "Anita Mui \u6885\u8273\u82B3",
              "A-Mei \u5F20\u60E0\u59B9"
            ],
            answer: 0
          },
          {
            q: "\u6D77\u9614\u5929\u7A7A Boundless Oceans, Vast Skies",
            options: [
              "F.I.R.",
              "Grasshopper \u8349\u8722",
              "Mayday \u4E94\u6708\u5929",
              "Beyond"
            ],
            answer: 3
          },
          {
            q: "\u606D\u559C\u53D1\u8D22 Gong Xi Fa Cai",
            options: [
              "Andy Lau \u5218\u5FB7\u534E",
              "Jacky Cheung \u5F20\u5B66\u53CB",
              "Aaron Kwok \u90ED\u5BCC\u57CE",
              "Jackie Chan \u6210\u9F99"
            ],
            answer: 0
          },
          {
            q: "\u6C5F\u5357 River South",
            options: [
              "Jay Chou \u5468\u6770\u4F26",
              "Wakin Chau \u5468\u534E\u5065",
              "David Tao \u9676\u5586",
              "JJ Lin \u6797\u4FCA\u6770"
            ],
            answer: 3
          },
          {
            q: "\u52C7\u6C14 Courage",
            options: [
              "Fish Leong \u6881\u9759\u8339",
              "Elva Hsiao \u8427\u4E9A\u8F69",
              "Jolin Tsai \u8521\u4F9D\u6797",
              "Stefanie Sun \u5B59\u71D5\u59FF"
            ],
            answer: 0
          },
          {
            q: "\u670B\u53CB Friends",
            options: [
              "Wakin Chau \u5468\u534E\u5065",
              "Andy Lau \u5218\u5FB7\u534E",
              "JJ Lin \u6797\u4FCA\u6770",
              "Jacky Cheung \u5F20\u5B66\u53CB"
            ],
            answer: 0
          },
          {
            q: "\u6CE1\u6CAB Bubble",
            options: [
              "A-Lin",
              "G.E.M. \u9093\u7D2B\u68CB",
              "Hebe Tien \u7530\u99A5\u7504",
              "Fish Leong \u6881\u9759\u8339"
            ],
            answer: 1
          },
          {
            q: "\u98D8\u5411\u5317\u65B9 Stranger in the North",
            options: [
              "Joker Xue \u859B\u4E4B\u8C26",
              "JJ Lin \u6797\u4FCA\u6770",
              "Crowd Lu \u5362\u5E7F\u4EF2",
              "Namewee \u9EC4\u660E\u5FD7"
            ],
            answer: 3
          },
          {
            q: "\u5341\u5E74 Ten Years",
            options: [
              "Jay Chou \u5468\u6770\u4F26",
              "Eason Chan \u9648\u5955\u8FC5",
              "Andy Lau \u5218\u5FB7\u534E",
              "Leo Ku \u53E4\u5DE8\u57FA"
            ],
            answer: 1
          },
          {
            q: "All I Want for Christmas Is You",
            options: [
              "Mariah Carey",
              "Madonna",
              "Whitney Houston",
              "Celine Dion"
            ],
            answer: 0
          },
          {
            q: "Last Christmas\n\u53BB\u5E74\u5723\u8BDE",
            options: [
              "Queen",
              "ABBA",
              "Westlife",
              "Wham!"
            ],
            answer: 3
          }
        ],
        taglineZh: "K\u6B4C\u4E4B\u738B\uFF0C\u8FD9\u5C40\u662F\u4F60\u7684",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u9898\u76EE",
          "\u5728\u624B\u673A\u4E0A\u70B9\u7B54\u6848",
          "\u7B54\u5BF9\u53C8\u5FEB\uFF0C\u5206\u6570\u66F4\u9AD8"
        ],
        minutes: 3,
        ready: true,
        cat: "music"
      },
      {
        id: "which-came-first-my",
        name: "Which Came First?",
        nameZh: "\u54EA\u4E2A\u6BD4\u8F83\u65E9",
        type: "choice",
        icon: "\u{1F4C5}",
        tagline: "Santa is old, but how is your memory?",
        rules: [
          "Read it on the TV",
          "Tap your answer on the phone",
          "Faster right answers score more"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "seated"
        ],
        options: {
          rounds: 5,
          seconds: 12
        },
        content: [
          {
            q: "Which came first?\n\u54EA\u4E2A\u6BD4\u8F83\u65E9\uFF1F",
            options: [
              "Penang Bridge\n\u69DF\u57CE\u5927\u6865",
              "Petronas Twin Towers\n\u53CC\u5CF0\u5854"
            ],
            answer: 0,
            note: "1985, then 1998.\n\u5148 1985,\u540E 1998"
          },
          {
            q: "Which came first?\n\u54EA\u4E2A\u6BD4\u8F83\u65E9\uFF1F",
            options: [
              "Grab in Malaysia\n\u5927\u9A6C\u7684 Grab",
              "The LRT in KL\n\u5409\u9686\u5761\u8F7B\u5FEB\u94C1"
            ],
            answer: 1,
            note: "1996, then 2012 as MyTeksi.\n\u8F7B\u5FEB\u94C1 1996 \u5E74,Grab \u524D\u8EAB 2012 \u5E74\u3002"
          },
          {
            q: "Which came first?\n\u54EA\u4E2A\u6BD4\u8F83\u65E9\uFF1F",
            options: [
              "Malaysia's independence\n\u72EC\u7ACB\u65E5",
              "The forming of Malaysia\n\u9A6C\u6765\u897F\u4E9A\u6210\u7ACB"
            ],
            answer: 0,
            note: "1957, then 1963.\n\u5148 1957,\u540E 1963"
          },
          {
            q: "Which came first?\n\u54EA\u4E2A\u6BD4\u8F83\u65E9\uFF1F",
            options: [
              "KLIA airport\n\u5409\u9686\u5761\u56FD\u9645\u673A\u573A",
              "Proton Saga\n\u7B2C\u4E00\u8F86 Proton Saga"
            ],
            answer: 1,
            note: "1985, then 1998.\n\u5148 1985,\u540E 1998"
          },
          {
            q: "Which came first?\n\u54EA\u4E2A\u6BD4\u8F83\u65E9\uFF1F",
            options: [
              "Genting Highlands resort company\n\u4E91\u9876\u516C\u53F8",
              "Legoland Malaysia\n\u5927\u9A6C\u4E50\u9AD8\u4E50\u56ED"
            ],
            answer: 0,
            note: "1965, then 2012.\n\u5148 1965,\u540E 2012"
          },
          {
            q: "Which came first?\n\u54EA\u4E2A\u6BD4\u8F83\u65E9\uFF1F",
            options: [
              "Merdeka 118 tower\n\u9ED8\u8FEA\u5361 118 \u5927\u697C",
              "KL Tower\n\u5409\u9686\u5761\u5854"
            ],
            answer: 1,
            note: "KL Tower opened in the 1990s.\n\u5409\u9686\u5761\u5854\u5728 1990 \u5E74\u4EE3\u5F00\u653E\u3002"
          },
          {
            q: "Which came first?\n\u54EA\u4E2A\u6BD4\u8F83\u65E9\uFF1F",
            options: [
              "Home Alone (film)\n\u5C0F\u9B3C\u5F53\u5BB6(\u7535\u5F71)",
              "Kung Fu Hustle (film)\n\u529F\u592B(\u7535\u5F71)"
            ],
            answer: 0,
            note: "1990, then 2004.\n\u5148 1990,\u540E 2004"
          },
          {
            q: "Which came first?\n\u54EA\u4E2A\u6BD4\u8F83\u65E9\uFF1F",
            options: [
              "WhatsApp",
              "Facebook"
            ],
            answer: 1,
            note: "2004, then 2009.\n\u5148 2004,\u540E 2009"
          },
          {
            q: "Which came first?\n\u54EA\u4E2A\u6BD4\u8F83\u65E9\uFF1F",
            options: [
              "Last Christmas (song)\nLast Christmas(\u6B4C)",
              "All I Want for Christmas Is You"
            ],
            answer: 0,
            note: "1984, then 1994.\n\u5148 1984,\u540E 1994"
          },
          {
            q: "Which came first?\n\u54EA\u4E2A\u6BD4\u8F83\u65E9\uFF1F",
            options: [
              "Michelle Yeoh's Oscar\n\u6768\u7D2B\u743C\u62FF\u5965\u65AF\u5361",
              "Lee Chong Wei's first Olympic medal\n\u674E\u5B97\u4F1F\u7B2C\u4E00\u9762\u5965\u8FD0\u5956\u724C"
            ],
            answer: 1,
            note: "2008, then 2023.\n\u5148 2008,\u540E 2023"
          }
        ],
        taglineZh: "\u5723\u8BDE\u8001\u4EBA\u8001\u4E86\uFF0C\u4F60\u7684\u8BB0\u6027\u5462\uFF1F",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u9898\u76EE",
          "\u5728\u624B\u673A\u4E0A\u70B9\u7B54\u6848",
          "\u7B54\u5BF9\u53C8\u5FEB\uFF0C\u5206\u6570\u66F4\u9AD8"
        ],
        minutes: 2,
        ready: true,
        cat: "quiz"
      },
      {
        id: "bigger-number",
        name: "Which Is More?",
        nameZh: "\u54EA\u4E2A\u6BD4\u8F83\u591A",
        type: "choice",
        icon: "\u2696\uFE0F",
        tagline: "Santa's list needs counting",
        rules: [
          "Read it on the TV",
          "Tap your answer on the phone",
          "Faster right answers score more"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "seated"
        ],
        options: {
          rounds: 5,
          seconds: 12
        },
        content: [
          {
            q: "Which is more?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "Floors in one Petronas tower\n\u4E00\u5EA7\u53CC\u5CF0\u5854\u7684\u697C\u5C42",
              "Weeks in a year\n\u4E00\u5E74\u6709\u51E0\u4E2A\u661F\u671F"
            ],
            answer: 0,
            note: "88 against 52.\n88 \u5BF9 52"
          },
          {
            q: "Which is more?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "States in Malaysia\n\u5927\u9A6C\u7684\u5DDE",
              "Animals in the zodiac\n\u5341\u4E8C\u751F\u8096"
            ],
            answer: 0,
            note: "13 against 12.\n13 \u5BF9 12"
          },
          {
            q: "Which is more?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "Days of Chinese New Year\n\u519C\u5386\u65B0\u5E74\u7684\u5929\u6570",
              "Days of Christmas in the song\n\u6B4C\u91CC\u5723\u8BDE\u8282\u7684\u5929\u6570"
            ],
            answer: 0,
            note: "15 against 12.\n15 \u5BF9 12"
          },
          {
            q: "Which is more?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "Tiles in a full mahjong set\n\u4E00\u526F\u5B8C\u6574\u9EBB\u5C06\u7684\u724C",
              "Cards in a normal deck\n\u4E00\u526F\u6251\u514B\u724C"
            ],
            answer: 0,
            note: "144 against 52.\n144 \u5BF9 52"
          },
          {
            q: "Which is more?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "Steps at Batu Caves\n\u9ED1\u98CE\u6D1E\u7684\u697C\u68AF",
              "Days in a year\n\u4E00\u5E74\u7684\u5929\u6570"
            ],
            answer: 1,
            note: "272 against 365.\n272 \u5BF9 365"
          },
          {
            q: "Which is more?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "Sen in RM5\nRM5 \u6709\u51E0\u4ED9",
              "Minutes in 8 hours\n8 \u5C0F\u65F6\u6709\u51E0\u5206\u949F"
            ],
            answer: 0,
            note: "500 against 480.\n500 \u5BF9 480"
          },
          {
            q: "Which is more?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "Two chopsticks for each of 10 people\n10 \u4E2A\u4EBA\u6BCF\u4EBA\u4E24\u652F\u7B77\u5B50",
              "Satay sticks in 3 sets of 6\n3 \u4EFD\u6C99\u7239\uFF0C\u6BCF\u4EFD 6 \u652F"
            ],
            answer: 0,
            note: "20 against 18.\n20 \u5BF9 18"
          },
          {
            q: "Which is more?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "Letters in KUALA LUMPUR\nKUALA LUMPUR \u7684\u5B57\u6BCD",
              "Letters in JOHOR BAHRU\nJOHOR BAHRU \u7684\u5B57\u6BCD"
            ],
            answer: 0,
            note: "11 against 10.\n11 \u5BF9 10"
          },
          {
            q: "Which is more?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "Days from Christmas to CNY 2027\n\u5723\u8BDE\u8282\u5230 2027 \u5E74\u521D\u4E00\u7684\u5929\u6570",
              "Hours in two days\n\u4E24\u5929\u6709\u51E0\u5C0F\u65F6"
            ],
            answer: 1,
            note: "43 against 48.\n43 \u5BF9 48"
          },
          {
            q: "Which is more?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "Public holidays on Christmas Day in Malaysia\n\u5927\u9A6C\u5723\u8BDE\u8282\u7684\u516C\u5171\u5047\u671F",
              "Snow days in KL\n\u5409\u9686\u5761\u4E0B\u96EA\u7684\u65E5\u5B50"
            ],
            answer: 0,
            note: "1 against 0.\n1 \u5BF9 0"
          }
        ],
        taglineZh: "\u5723\u8BDE\u8001\u4EBA\u7684\u540D\u5355\u8981\u6570\u6E05\u695A",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u9898\u76EE",
          "\u5728\u624B\u673A\u4E0A\u70B9\u7B54\u6848",
          "\u7B54\u5BF9\u53C8\u5FEB\uFF0C\u5206\u6570\u66F4\u9AD8"
        ],
        minutes: 2,
        ready: true,
        cat: "quiz"
      },
      {
        id: "tap-the-fake",
        name: "Spot the Fake Present",
        nameZh: "\u4E09\u771F\u4E00\u5047",
        type: "choice",
        icon: "\u{1F643}",
        tagline: "Three are real, one is rubbish",
        rules: [
          "Read it on the TV",
          "Tap your answer on the phone",
          "Faster right answers score more"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "calm",
          "seated",
          "gifts"
        ],
        options: {
          rounds: 5,
          seconds: 15
        },
        content: [
          {
            q: "Three are kopitiam drinks. Tap the fake.\n\u4E09\u4E2A\u662F\u8336\u5BA4\u996E\u6599\uFF0C\u70B9\u51FA\u5047\u7684\u3002",
            options: [
              "Kopi-O",
              "Teh-C",
              "Kopi-Z",
              "Cham"
            ],
            answer: 2
          },
          {
            q: "Three are real Malaysian dishes. Tap the fake.\n\u4E09\u4E2A\u662F\u771F\u7684\u5927\u9A6C\u7F8E\u98DF\uFF0C\u70B9\u51FA\u5047\u7684\u3002",
            options: [
              "Nasi snowman",
              "Nasi kerabu",
              "Nasi dagang",
              "Nasi lemak\n\u6930\u6D46\u996D"
            ],
            answer: 0
          },
          {
            q: "Three are Santa's reindeer. Tap the fake.\n\u4E09\u4E2A\u662F\u5723\u8BDE\u8001\u4EBA\u7684\u9A6F\u9E7F\uFF0C\u70B9\u51FA\u5047\u7684\u3002",
            options: [
              "Comet",
              "Cupid",
              "Donner",
              "Durian"
            ],
            answer: 3
          },
          {
            q: "Three are Malaysian towns. Tap the fake.\n\u4E09\u4E2A\u662F\u5927\u9A6C\u7684\u5730\u65B9\uFF0C\u70B9\u51FA\u5047\u7684\u3002",
            options: [
              "Batu Santa",
              "Batu Pahat\n\u5CC7\u682A\u5DF4\u8F96",
              "Batu Kawan",
              "Batu Gajah\n\u534E\u90FD\u7259\u4E5F"
            ],
            answer: 0
          },
          {
            q: "Three are real durian names. Tap the fake.\n\u4E09\u4E2A\u662F\u771F\u7684\u69B4\u83B2\u54C1\u79CD\uFF0C\u70B9\u51FA\u5047\u7684\u3002",
            options: [
              "Musang King\n\u732B\u5C71\u738B",
              "D24",
              "Black Thorn\n\u9ED1\u523A",
              "Red Claus\n\u7EA2\u5723\u8BDE"
            ],
            answer: 3
          },
          {
            q: "Three are lines you hear at yee sang. Tap the fake.\n\u4E09\u53E5\u662F\u635E\u751F\u4F1A\u558A\u7684\uFF0C\u70B9\u51FA\u5047\u7684\u3002",
            options: [
              "Merry merry fatt christ",
              "Nin nin yau yue\n\u5E74\u5E74\u6709\u4F59",
              "Huat ah\n\u53D1\u554A",
              "Gong hei fatt choy\n\u606D\u559C\u53D1\u8D22"
            ],
            answer: 0
          },
          {
            q: "Three are real roti. Tap the fake.\n\u4E09\u4E2A\u662F\u771F\u7684\u714E\u997C\uFF0C\u70B9\u51FA\u5047\u7684\u3002",
            options: [
              "Roti salji",
              "Roti telur",
              "Roti tisu",
              "Roti bom"
            ],
            answer: 0
          },
          {
            q: "Three are real Christmas songs. Tap the fake.\n\u4E09\u9996\u662F\u771F\u7684\u5723\u8BDE\u6B4C\uFF0C\u70B9\u51FA\u5047\u7684\u3002",
            options: [
              "Jingle Bells\n\u94C3\u513F\u54CD\u53EE\u5F53",
              "Jingle Durian",
              "Jingle Bell Rock",
              "Silver Bells"
            ],
            answer: 1
          },
          {
            q: "Three are mahjong tiles. Tap the fake.\n\u4E09\u5F20\u662F\u9EBB\u5C06\u724C\uFF0C\u70B9\u51FA\u5047\u7684\u3002",
            options: [
              "Nine Dots\n\u4E5D\u7B52",
              "Red Dragon\n\u7EA2\u4E2D",
              "East Wind\n\u4E1C\u98CE",
              "Green Santa\n\u7EFF\u5723\u8BDE"
            ],
            answer: 3
          },
          {
            q: "Three are real MRT or LRT stations. Tap the fake.\n\u4E09\u4E2A\u662F\u771F\u7684\u6377\u8FD0\u6216\u8F7B\u5FEB\u94C1\u7AD9\uFF0C\u70B9\u51FA\u5047\u7684\u3002",
            options: [
              "Bukit Bintang",
              "North Pole\n\u5317\u6781",
              "Pasar Seni",
              "Taman Jaya"
            ],
            answer: 1
          }
        ],
        taglineZh: "\u4E09\u4E2A\u662F\u771F\u7684\uFF0C\u4E00\u4E2A\u662F\u4E71\u7F16\u7684",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u9898\u76EE",
          "\u5728\u624B\u673A\u4E0A\u70B9\u7B54\u6848",
          "\u7B54\u5BF9\u53C8\u5FEB\uFF0C\u5206\u6570\u66F4\u9AD8"
        ],
        minutes: 2,
        ready: true,
        cat: "quiz"
      },
      {
        id: "badly-told-movies",
        name: "Badly Told Movies",
        nameZh: "\u70C2\u5267\u60C5\u731C\u7535\u5F71",
        type: "choice",
        icon: "\u{1F3AC}",
        tagline: "Famous films, told by Santa after too much turkey",
        rules: [
          "Read it on the TV",
          "Tap your answer on the phone",
          "Faster right answers score more"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "funny",
          "seated",
          "food",
          "shows"
        ],
        options: {
          rounds: 6,
          seconds: 18
        },
        content: [
          {
            q: "Boy is left at home and attacks two uncles with paint tins.\n\u5C0F\u7537\u5B69\u4E00\u4E2A\u4EBA\u5728\u5BB6\uFF0C\u7528\u6CB9\u6F06\u6876\u653B\u51FB\u4E24\u4E2A\u5B89\u54E5\u3002",
            options: [
              "Elf\n\u5723\u8BDE\u7CBE\u7075",
              "Shaolin Soccer\n\u5C11\u6797\u8DB3\u7403",
              "Home Alone\n\u5C0F\u9B3C\u5F53\u5BB6",
              "The Karate Kid\n\u529F\u592B\u5C0F\u5B50"
            ],
            answer: 2
          },
          {
            q: "Ex-monk teaches his brothers to kick a ball very, very hard.\n\u51FA\u5BB6\u4EBA\u6559\u5E08\u5144\u5F1F\u8E22\u7403\uFF0C\u8E22\u5F97\u975E\u5E38\u7528\u529B\u3002",
            options: [
              "Shaolin Soccer\n\u5C11\u6797\u8DB3\u7403",
              "Ip Man\n\u53F6\u95EE",
              "Goal!\n\u4E00\u7403\u6210\u540D",
              "Kung Fu Panda\n\u529F\u592B\u718A\u732B"
            ],
            answer: 0
          },
          {
            q: "Landlady shouts so loudly that gangsters fly away.\n\u5305\u79DF\u5A46\u558A\u5F97\u592A\u5927\u58F0\uFF0C\u9ED1\u5E2E\u90FD\u98DE\u8D70\u4E86\u3002",
            options: [
              "Police Story\n\u8B66\u5BDF\u6545\u4E8B",
              "Drunken Master\n\u9189\u62F3",
              "Crazy Rich Asians\n\u75AF\u72C2\u4E9A\u6D32\u5BCC\u8C6A",
              "Kung Fu Hustle\n\u529F\u592B"
            ],
            answer: 3
          },
          {
            q: "Girlfriend finds out he is rich, his mother is not happy.\n\u5973\u670B\u53CB\u53D1\u73B0\u4ED6\u5F88\u6709\u94B1\uFF0C\u4ED6\u5988\u5988\u4E0D\u9AD8\u5174\u3002",
            options: [
              "Crazy Rich Asians\n\u75AF\u72C2\u4E9A\u6D32\u5BCC\u8C6A",
              "Titanic\n\u94C1\u8FBE\u5C3C\u53F7",
              "The Farewell\n\u522B\u544A\u8BC9\u5979",
              "Parasite\n\u5BC4\u751F\u4E0A\u6D41"
            ],
            answer: 0
          },
          {
            q: "Quiet man in Foshan politely beats up ten people.\n\u4F5B\u5C71\u4E00\u4E2A\u5B89\u9759\u7684\u7537\u4EBA\uFF0C\u5F88\u6709\u793C\u8C8C\u5730\u6253\u8D62\u5341\u4E2A\u4EBA\u3002",
            options: [
              "Hero\n\u82F1\u96C4",
              "Infernal Affairs\n\u65E0\u95F4\u9053",
              "Shaolin Soccer\n\u5C11\u6797\u8DB3\u7403",
              "Ip Man\n\u53F6\u95EE"
            ],
            answer: 3
          },
          {
            q: "Laundry shop owner fights her tax bill in many universes.\n\u6D17\u8863\u5E97\u8001\u677F\u5A18\u5728\u5F88\u591A\u5B87\u5B99\u91CC\u5BF9\u6297\u7A0E\u5355\u3002",
            options: [
              "Everything Everywhere All at Once\n\u5988\u7684\u591A\u91CD\u5B87\u5B99",
              "Mulan\n\u82B1\u6728\u5170",
              "Coco\n\u73A9\u8F6C\u6781\u4E50\u56ED",
              "Doctor Strange\n\u5947\u5F02\u535A\u58EB"
            ],
            answer: 0
          },
          {
            q: "Panda works in a noodle shop, then saves China.\n\u718A\u732B\u5728\u9762\u5E97\u6253\u5DE5\uFF0C\u540E\u6765\u62EF\u6551\u4E86\u4E2D\u56FD\u3002",
            options: [
              "Kung Fu Panda\n\u529F\u592B\u718A\u732B",
              "Raya and the Last Dragon\n\u5BFB\u9F99\u4F20\u8BF4",
              "Turning Red\n\u9752\u6625\u53D8\u5F62\u8BB0",
              "Mulan\n\u82B1\u6728\u5170"
            ],
            answer: 0
          },
          {
            q: "Girl joins the army for her father, with a tiny dragon.\n\u5973\u5B69\u4EE3\u7236\u4ECE\u519B\uFF0C\u5E26\u7740\u4E00\u6761\u5C0F\u9F99\u3002",
            options: [
              "Raya and the Last Dragon\n\u5BFB\u9F99\u4F20\u8BF4",
              "Mulan\n\u82B1\u6728\u5170",
              "Frozen\n\u51B0\u96EA\u5947\u7F18",
              "Hero\n\u82F1\u96C4"
            ],
            answer: 1
          },
          {
            q: "Green neighbour hates Christmas and steals it.\n\u7EFF\u8272\u90BB\u5C45\u8BA8\u538C\u5723\u8BDE\u8282\uFF0C\u628A\u5B83\u5077\u8D70\u3002",
            options: [
              "Gremlins\n\u5C0F\u7CBE\u7075",
              "Shrek\n\u53F2\u745E\u514B",
              "Elf\n\u5723\u8BDE\u7CBE\u7075",
              "The Grinch\n\u5723\u8BDE\u602A\u6770"
            ],
            answer: 3
          },
          {
            q: "Boy takes a stranger's train in his pyjamas.\n\u5C0F\u7537\u5B69\u7A7F\u7740\u7761\u8863\u4E0A\u4E86\u964C\u751F\u4EBA\u7684\u706B\u8F66\u3002",
            options: [
              "Home Alone\n\u5C0F\u9B3C\u5F53\u5BB6",
              "The Polar Express\n\u6781\u5730\u7279\u5FEB",
              "Train to Busan\n\u5C38\u901F\u5217\u8F66",
              "Spirited Away\n\u5343\u4E0E\u5343\u5BFB"
            ],
            answer: 1
          },
          {
            q: "Tall man in green tights eats sugar and looks for his father.\n\u7A7F\u7EFF\u8272\u7D27\u8EAB\u88E4\u7684\u9AD8\u4E2A\u5B50\uFF0C\u7231\u5403\u7CD6\uFF0C\u5230\u5904\u627E\u7238\u7238\u3002",
            options: [
              "Elf\n\u5723\u8BDE\u7CBE\u7075",
              "Klaus\n\u514B\u52B3\u65AF",
              "Robin Hood\n\u7F57\u5BBE\u6C49",
              "The Grinch\n\u5723\u8BDE\u602A\u6770"
            ],
            answer: 0
          },
          {
            q: "Everyone on the train to Busan has a very bad day.\n\u53BB\u91DC\u5C71\u7684\u706B\u8F66\u4E0A\uFF0C\u5927\u5BB6\u90FD\u8FC7\u5F97\u5F88\u60E8\u3002",
            options: [
              "The Polar Express\n\u6781\u5730\u7279\u5FEB",
              "Snowpiercer\n\u96EA\u56FD\u5217\u8F66",
              "Parasite\n\u5BC4\u751F\u4E0A\u6D41",
              "Train to Busan\n\u5C38\u901F\u5217\u8F66"
            ],
            answer: 3
          }
        ],
        taglineZh: "\u5723\u8BDE\u8001\u4EBA\u5403\u592A\u9971\u4EE5\u540E\u8BB2\u7684\u7535\u5F71",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u9898\u76EE",
          "\u5728\u624B\u673A\u4E0A\u70B9\u7B54\u6848",
          "\u7B54\u5BF9\u53C8\u5FEB\uFF0C\u5206\u6570\u66F4\u9AD8"
        ],
        minutes: 3,
        ready: true,
        cat: "quiz"
      },
      {
        id: "festival-mix-up",
        name: "Santa Mixes Up the Festivals",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u641E\u9519\u8282\u65E5",
        type: "choice",
        icon: "\u{1F3EE}",
        tagline: "So many holidays, poor Santa",
        rules: [
          "Read it on the TV",
          "Tap your answer on the phone",
          "Faster right answers score more"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "calm",
          "seated",
          "local"
        ],
        options: {
          rounds: 5,
          seconds: 15
        },
        content: [
          {
            q: "Lanterns and mooncakes\n\u706F\u7B3C\u548C\u6708\u997C",
            options: [
              "Chinese New Year\n\u519C\u5386\u65B0\u5E74",
              "Deepavali\n\u5C60\u5996\u8282",
              "Mid-Autumn Festival\n\u4E2D\u79CB\u8282",
              "Christmas\n\u5723\u8BDE\u6B4C"
            ],
            answer: 2
          },
          {
            q: "Rice dumplings and dragon boats\n\u7CBD\u5B50\u548C\u9F99\u821F",
            options: [
              "Dragon Boat Festival\n\u7AEF\u5348\u8282",
              "Qing Ming\n\u6E05\u660E\u8282",
              "Chap Goh Meh\n\u5143\u5BB5\u8282",
              "Winter Solstice\n\u51AC\u81F3"
            ],
            answer: 0
          },
          {
            q: "Glutinous rice balls just before Christmas\n\u5723\u8BDE\u8282\u524D\u51E0\u5929\u5403\u6C64\u5706",
            options: [
              "Hungry Ghost Festival\n\u4E2D\u5143\u8282",
              "Thaipusam\n\u5927\u5B9D\u68EE\u8282",
              "Mid-Autumn Festival\n\u4E2D\u79CB\u8282",
              "Winter Solstice (Dong Zhi)\n\u51AC\u81F3"
            ],
            answer: 3
          },
          {
            q: "Throwing mandarin oranges to find love\n\u629B\u67D1\u627E\u59FB\u7F18",
            options: [
              "Chap Goh Meh\n\u5143\u5BB5\u8282",
              "Christmas Eve\n\u5E73\u5B89\u591C",
              "Merdeka\n\u56FD\u5E86\u65E5",
              "Mooncake Festival\n\u6708\u997C\u8282"
            ],
            answer: 0
          },
          {
            q: "Cleaning ancestors' graves\n\u626B\u5893",
            options: [
              "Dong Zhi\n\u51AC\u81F3",
              "New Year's Eve\n\u9664\u5915",
              "Wesak Day\n\u536B\u585E\u8282",
              "Qing Ming\n\u6E05\u660E\u8282"
            ],
            answer: 3
          },
          {
            q: "Empty front-row seats at a noisy street show\n\u8857\u8FB9\u5F88\u5435\u7684\u620F\u53F0\uFF0C\u7B2C\u4E00\u6392\u6CA1\u4EBA\u5750",
            options: [
              "Hungry Ghost Festival\n\u4E2D\u5143\u8282",
              "Hari Raya\n\u5F00\u658B\u8282",
              "Christmas\n\u5723\u8BDE\u6B4C",
              "Merdeka\n\u56FD\u5E86\u65E5"
            ],
            answer: 0
          },
          {
            q: "Kolam patterns made of coloured rice\n\u5F69\u8272\u7C73\u753B\u6210\u7684\u56FE\u6848",
            options: [
              "Deepavali\n\u5C60\u5996\u8282",
              "Gawai\n\u4E30\u6536\u8282",
              "Wesak Day\n\u536B\u585E\u8282",
              "Hari Raya\n\u5F00\u658B\u8282"
            ],
            answer: 0
          },
          {
            q: "Ketupat and open houses\n\u9A6C\u6765\u7CBD\u548C\u5F00\u653E\u95E8\u6237",
            options: [
              "Chinese New Year\n\u519C\u5386\u65B0\u5E74",
              "Hari Raya\n\u5F00\u658B\u8282",
              "Christmas\n\u5723\u8BDE\u6B4C",
              "Thaipusam\n\u5927\u5B9D\u68EE\u8282"
            ],
            answer: 1
          },
          {
            q: "Turkey, tinsel and a mall full of fake snow\n\u706B\u9E21\u3001\u5F69\u5E26\u548C\u6EE1\u5546\u573A\u7684\u5047\u96EA",
            options: [
              "Malaysia Day\n\u9A6C\u6765\u897F\u4E9A\u65E5",
              "Chinese New Year\n\u519C\u5386\u65B0\u5E74",
              "Deepavali\n\u5C60\u5996\u8282",
              "Christmas\n\u5723\u8BDE\u6B4C"
            ],
            answer: 3
          },
          {
            q: "Fireworks and the national flag on 31 August\n8 \u6708 31 \u65E5\u7684\u70DF\u82B1\u548C\u56FD\u65D7",
            options: [
              "New Year's Eve\n\u9664\u5915",
              "Merdeka\n\u56FD\u5E86\u65E5",
              "Malaysia Day\n\u9A6C\u6765\u897F\u4E9A\u65E5",
              "Labour Day\n\u52B3\u52A8\u8282"
            ],
            answer: 1
          }
        ],
        taglineZh: "\u8282\u65E5\u592A\u591A\uFF0C\u5723\u8BDE\u8001\u4EBA\u5934\u6655\u4E86",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u9898\u76EE",
          "\u5728\u624B\u673A\u4E0A\u70B9\u7B54\u6848",
          "\u7B54\u5BF9\u53C8\u5FEB\uFF0C\u5206\u6570\u66F4\u9AD8"
        ],
        minutes: 2,
        ready: true,
        cat: "quiz"
      },
      {
        id: "finish-the-carol",
        name: "Shopping Mall Carols",
        nameZh: "\u5546\u573A\u5723\u8BDE\u6B4C\u63A5\u5531",
        type: "choice",
        icon: "\u{1F384}",
        tagline: "You have heard these since November",
        rules: [
          "Read it on the TV",
          "Tap your answer on the phone",
          "Faster right answers score more"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "music",
          "seated",
          "shows"
        ],
        options: {
          rounds: 5,
          seconds: 12
        },
        content: [
          {
            q: "Dashing through the snow, in a...",
            options: [
              "big red shiny sleigh",
              "very full LRT",
              "one-horse open sleigh",
              "two-horse wooden cart"
            ],
            answer: 2
          },
          {
            q: "O'er the fields we go...",
            options: [
              "laughing all the way",
              "singing all the day",
              "with bells upon the sleigh",
              "stuck along the way"
            ],
            answer: 0
          },
          {
            q: "Silent night, holy night, all is calm...",
            options: [
              "all is white",
              "all is quiet",
              "all is right",
              "all is bright"
            ],
            answer: 3
          },
          {
            q: "Deck the halls with boughs of holly, 'tis the season...",
            options: [
              "to be jolly",
              "to eat curry",
              "to be merry",
              "for a party"
            ],
            answer: 0
          },
          {
            q: "Joy to the world, the Lord is...",
            options: [
              "born",
              "here",
              "near",
              "come"
            ],
            answer: 3
          },
          {
            q: "We wish you a merry Christmas and a...",
            options: [
              "happy new year",
              "jolly good year",
              "big bonus this year",
              "holiday cheer"
            ],
            answer: 0
          },
          {
            q: "Away in a manger, no crib for a...",
            options: [
              "bed",
              "lamb",
              "king",
              "child"
            ],
            answer: 0
          },
          {
            q: "Hark! the herald angels sing, glory to the...",
            options: [
              "King of Kings",
              "newborn King",
              "holy child",
              "shining star"
            ],
            answer: 1
          },
          {
            q: "Jingle bells, jingle bells, jingle...",
            options: [
              "on the way",
              "every day",
              "night and day",
              "all the way"
            ],
            answer: 3
          },
          {
            q: "O come, all ye faithful, joyful and...",
            options: [
              "thankful",
              "triumphant",
              "merry",
              "singing"
            ],
            answer: 1
          }
        ],
        taglineZh: "\u4ECE\u5341\u4E00\u6708\u5C31\u542C\u5230\u73B0\u5728",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u9898\u76EE",
          "\u5728\u624B\u673A\u4E0A\u70B9\u7B54\u6848",
          "\u7B54\u5BF9\u53C8\u5FEB\uFF0C\u5206\u6570\u66F4\u9AD8"
        ],
        minutes: 2,
        ready: true,
        cat: "music"
      },
      {
        id: "festive-makan",
        name: "Festive Makan",
        nameZh: "\u8282\u65E5\u7F8E\u98DF",
        type: "choice",
        icon: "\u{1F96E}",
        tagline: "A quiz for people who came for the food",
        rules: [
          "Read it on the TV",
          "Tap your answer on the phone",
          "Faster right answers score more"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "calm",
          "seated",
          "food"
        ],
        options: {
          rounds: 6,
          seconds: 15
        },
        content: [
          {
            q: "Which town is said to be the home of Malaysian yee sang?\n\u5927\u9A6C\u9C7C\u751F\u636E\u8BF4\u4ECE\u54EA\u91CC\u5F00\u59CB\uFF1F",
            options: [
              "Ipoh\n\u6021\u4FDD",
              "Muar\n\u9EBB\u5761",
              "Seremban\n\u8299\u84C9",
              "Kuching\n\u53E4\u664B"
            ],
            answer: 2
          },
          {
            q: "What do you stir into the soup for Dong Zhi?\n\u51AC\u81F3\u7684\u751C\u6C64\u91CC\u653E\u4EC0\u4E48\uFF1F",
            options: [
              "Glutinous rice balls\n\u6C64\u5706",
              "Mooncakes\n\u6708\u997C",
              "Pineapple tarts\n\u9EC4\u68A8\u631E",
              "Bak chang\n\u8089\u7CBD"
            ],
            answer: 0
          },
          {
            q: "What fruit do you bring when you visit at Chinese New Year?\n\u519C\u5386\u65B0\u5E74\u62DC\u5E74\u8981\u5E26\u4EC0\u4E48\u6C34\u679C\uFF1F",
            options: [
              "Bananas\n\u9999\u8549",
              "Pears\n\u68A8",
              "Durians\n\u69B4\u83B2",
              "Mandarin oranges\n\u67D1"
            ],
            answer: 3
          },
          {
            q: "Penang or Kuala Lumpur: whose Hokkien mee is dark and thick?\n\u54EA\u91CC\u7684\u798F\u5EFA\u9762\u662F\u53C8\u9ED1\u53C8\u7C97\u7684\uFF1F",
            options: [
              "Kuala Lumpur\n\u5409\u9686\u5761",
              "Penang\n\u69DF\u57CE",
              "Neither\n\u90FD\u4E0D\u662F",
              "Both\n\u4E24\u4E2A\u90FD\u662F"
            ],
            answer: 0
          },
          {
            q: "Which leaf wraps a classic nasi lemak?\n\u4F20\u7EDF\u6930\u6D46\u996D\u7528\u4EC0\u4E48\u53F6\u5305\uFF1F",
            options: [
              "Lotus leaf\n\u8377\u53F6",
              "Mint leaf\n\u8584\u8377\u53F6",
              "Pandan leaf\n\u73ED\u5170\u53F6",
              "Banana leaf\n\u9999\u8549\u53F6"
            ],
            answer: 3
          },
          {
            q: "What makes kaya green or fragrant?\n\u5496\u6930\u7684\u9999\u5473\u548C\u7EFF\u8272\u6765\u81EA\u4EC0\u4E48\uFF1F",
            options: [
              "Pandan\n\u73ED\u5170",
              "Spinach\n\u83E0\u83DC",
              "Lime\n\u9752\u67E0",
              "Mint\n\u8584\u8377"
            ],
            answer: 0
          },
          {
            q: "What is a log cake shaped like?\n\u5723\u8BDE log cake \u505A\u6210\u4EC0\u4E48\u5F62\u72B6\uFF1F",
            options: [
              "A tree log\n\u6811\u5E72",
              "A drum\n\u9F13",
              "A brick\n\u7816\u5934",
              "A boat\n\u8239"
            ],
            answer: 0
          },
          {
            q: "Which spice gives gingerbread its name?\n\u59DC\u997C\u7684\u9999\u5473\u4E3B\u8981\u6765\u81EA\u4EC0\u4E48\uFF1F",
            options: [
              "Star anise\n\u516B\u89D2",
              "Ginger\n\u59DC",
              "Clove\n\u4E01\u9999",
              "Pepper\n\u80E1\u6912"
            ],
            answer: 1
          },
          {
            q: "What bird is the classic Western Christmas roast?\n\u897F\u5F0F\u5723\u8BDE\u5927\u9910\u901A\u5E38\u70E4\u4EC0\u4E48\uFF1F",
            options: [
              "Pigeon\n\u9E3D\u5B50",
              "Duck\n\u9E2D",
              "Ostrich\n\u9E35\u9E1F",
              "Turkey\n\u706B\u9E21"
            ],
            answer: 3
          },
          {
            q: "What do Teochew people like to eat a famous porridge with?\n\u6F6E\u5DDE\u7CA5\u901A\u5E38\u914D\u4EC0\u4E48\u5403\uFF1F",
            options: [
              "Cheese\n\u829D\u58EB",
              "Many small side dishes\n\u5F88\u591A\u5C0F\u83DC",
              "Chocolate\n\u5DE7\u514B\u529B",
              "Nothing at all\n\u4EC0\u4E48\u90FD\u4E0D\u914D"
            ],
            answer: 1
          },
          {
            q: "Which sauce goes with satay?\n\u6C99\u7239\u914D\u4EC0\u4E48\u9171\uFF1F",
            options: [
              "Peanut\n\u82B1\u751F\u9171",
              "Plum\n\u6885\u5B50\u9171",
              "Mayonnaise\n\u86CB\u9EC4\u9171",
              "Oyster\n\u869D\u6CB9"
            ],
            answer: 0
          },
          {
            q: "Fish is served at reunion dinner because the word sounds like...\n\u56E2\u5706\u996D\u8981\u6709\u9C7C\uFF0C\u56E0\u4E3A\u542C\u8D77\u6765\u50CF\u2026\u2026",
            options: [
              "Ten\n\u5341",
              "Happy\n\u5FEB\u4E50",
              "Family\n\u5BB6\u5EAD",
              "Surplus\n\u4F59"
            ],
            answer: 3
          }
        ],
        taglineZh: "\u4E13\u95E8\u4E3A\u4E86\u5403\u800C\u6765\u7684\u4EBA",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u9898\u76EE",
          "\u5728\u624B\u673A\u4E0A\u70B9\u7B54\u6848",
          "\u7B54\u5BF9\u53C8\u5FEB\uFF0C\u5206\u6570\u66F4\u9AD8"
        ],
        minutes: 3,
        ready: true,
        cat: "quiz"
      },
      {
        id: "riddle-lanterns",
        name: "Christmas Lantern Riddles",
        nameZh: "\u5723\u8BDE\u731C\u706F\u8C1C",
        type: "choice",
        icon: "\u{1F3EE}",
        tagline: "Lantern riddles hanging on a Christmas tree",
        rules: [
          "Read it on the TV",
          "Tap your answer on the phone",
          "Faster right answers score more"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "calm",
          "seated"
        ],
        options: {
          rounds: 5,
          seconds: 20
        },
        content: [
          {
            q: "The longer I stand, the shorter I grow. What am I?\n\u6211\u7AD9\u5F97\u8D8A\u4E45\u5C31\u8D8A\u77EE\u3002\u6211\u662F\u4EC0\u4E48\uFF1F",
            options: [
              "A snowman\n\u96EA\u4EBA",
              "A joss paper\n\u91D1\u7EB8",
              "A candle\n\u8721\u70DB",
              "A tree\n\u6811"
            ],
            answer: 2
          },
          {
            q: "I wear thorns outside, gold inside, and hotels ban me. What am I?\n\u5916\u9762\u6709\u523A\uFF0C\u91CC\u9762\u662F\u91D1\uFF0C\u9152\u5E97\u4E0D\u7ED9\u6211\u8FDB\u3002\u6211\u662F\u4EC0\u4E48\uFF1F",
            options: [
              "A durian\n\u69B4\u83B2",
              "A rich uncle\n\u6709\u94B1\u7684\u5B89\u54E5",
              "A cactus\n\u4ED9\u4EBA\u638C",
              "A rambutan\n\u7EA2\u6BDB\u4E39"
            ],
            answer: 0
          },
          {
            q: "Two thin brothers, always work together, first to taste the food. What are we?\n\u4E24\u4E2A\u7626\u5144\u5F1F\uFF0C\u505A\u4E8B\u5728\u4E00\u8D77\uFF0C\u4EC0\u4E48\u83DC\u90FD\u5148\u5C1D\u3002\u6211\u4EEC\u662F\u4EC0\u4E48\uFF1F",
            options: [
              "Satay sticks\n\u6C99\u7239\u68CD",
              "Straws\n\u5438\u7BA1",
              "Twins\n\u53CC\u80DE\u80CE",
              "Chopsticks\n\u7B77\u5B50"
            ],
            answer: 3
          },
          {
            q: "I have four winds and three dragons, but I am not a story. What am I?\n\u6211\u6709\u56DB\u4E2A\u98CE\u548C\u4E09\u4E2A\u9F99\uFF0C\u4F46\u4E0D\u662F\u6545\u4E8B\u3002\u6211\u662F\u4EC0\u4E48\uFF1F",
            options: [
              "A mahjong set\n\u4E00\u526F\u9EBB\u5C06",
              "A typhoon\n\u53F0\u98CE",
              "A kite\n\u98CE\u7B5D",
              "A temple\n\u5E99"
            ],
            answer: 0
          },
          {
            q: "I have many teeth but never bite. What am I?\n\u6211\u6709\u5F88\u591A\u7259\u9F7F\uFF0C\u4F46\u4ECE\u6765\u4E0D\u54AC\u4EBA\u3002\u6211\u662F\u4EC0\u4E48\uFF1F",
            options: [
              "A shark\n\u9CA8\u9C7C",
              "A lion\n\u72EE\u5B50",
              "A dragon\n\u9F99",
              "A comb\n\u68B3\u5B50"
            ],
            answer: 3
          },
          {
            q: "You throw me away when you need me, and take me back when you do not. What am I?\n\u8981\u7528\u5C31\u4E22\u51FA\u53BB\uFF0C\u4E0D\u7528\u5C31\u6536\u56DE\u6765\u3002\u6211\u662F\u4EC0\u4E48\uFF1F",
            options: [
              "A fishing net\n\u6E14\u7F51",
              "A slipper\n\u62D6\u978B",
              "A plate\n\u76D8\u5B50",
              "An umbrella\n\u96E8\u4F1E"
            ],
            answer: 0
          },
          {
            q: "I go up when the rain comes down. What am I?\n\u96E8\u4E0B\u6765\uFF0C\u6211\u5C31\u4E0A\u53BB\u3002\u6211\u662F\u4EC0\u4E48\uFF1F",
            options: [
              "An umbrella\n\u96E8\u4F1E",
              "A snowman\n\u96EA\u4EBA",
              "Laundry\n\u6652\u7684\u8863\u670D",
              "A river\n\u6CB3"
            ],
            answer: 0
          },
          {
            q: "I am red outside, happy inside, and nobody opens me in front of the giver. What am I?\n\u5916\u9762\u7EA2\uFF0C\u91CC\u9762\u5F00\u5FC3\uFF0C\u6CA1\u4EBA\u4F1A\u5F53\u9762\u6253\u5F00\u3002\u6211\u662F\u4EC0\u4E48\uFF1F",
            options: [
              "A lantern\n\u706F\u7B3C",
              "An ang pow\n\u7EA2\u5305",
              "A chilli\n\u8FA3\u6912",
              "Santa\n\u5723\u8BDE\u8001\u4EBA"
            ],
            answer: 1
          },
          {
            q: "I have twenty-four doors but no house. What am I?\n\u6211\u6709\u4E8C\u5341\u56DB\u6247\u95E8\uFF0C\u5374\u6CA1\u6709\u623F\u5B50\u3002\u6211\u662F\u4EC0\u4E48\uFF1F",
            options: [
              "A train\n\u706B\u8F66",
              "A shophouse\n\u5E97\u5C4B",
              "A mall\n\u5546\u573A",
              "An advent calendar\n\u5723\u8BDE\u5012\u6570\u65E5\u5386"
            ],
            answer: 3
          },
          {
            q: "I eat lettuce, dance on poles and have four human legs. What am I?\n\u6211\u5403\u751F\u83DC\uFF0C\u5728\u6869\u4E0A\u8DF3\u821E\uFF0C\u6709\u56DB\u53EA\u4EBA\u811A\u3002\u6211\u662F\u4EC0\u4E48\uFF1F",
            options: [
              "A dragon boat\n\u9F99\u821F",
              "A lion dance lion\n\u821E\u72EE\u7684\u72EE\u5B50",
              "A rabbit\n\u5154\u5B50",
              "A tired waiter\n\u5F88\u7D2F\u7684\u670D\u52A1\u5458"
            ],
            answer: 1
          }
        ],
        taglineZh: "\u6302\u5728\u5723\u8BDE\u6811\u4E0A\u7684\u706F\u8C1C",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u9898\u76EE",
          "\u5728\u624B\u673A\u4E0A\u70B9\u7B54\u6848",
          "\u7B54\u5BF9\u53C8\u5FEB\uFF0C\u5206\u6570\u66F4\u9AD8"
        ],
        minutes: 3,
        ready: true,
        cat: "quiz"
      },
      {
        id: "emoji-malaysia",
        name: "Where Is Santa Now?",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u53BB\u54EA\u91CC",
        type: "guess",
        icon: "\u{1F9F3}",
        tagline: "He only sends emoji, never his location",
        rules: [
          "Look at the puzzle on the TV",
          "Type your answer on the phone",
          "Faster guesses score more"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "seated",
          "local"
        ],
        options: {
          rounds: 6,
          seconds: 30
        },
        content: [
          {
            prompt: "\u{1F3B0}\u{1F3D4}\uFE0F\u{1F6A1}",
            hints: [
              "Cool air, lucky or not\n\u51C9\u51C9\u7684\uFF0C\u770B\u4F60\u6709\u6CA1\u6709\u8FD0\u6C14",
              "G______"
            ],
            answers: [
              "genting",
              "genting highlands",
              "\u4E91\u9876"
            ]
          },
          {
            prompt: "\u{1F353}\u{1F375}\u{1F3D4}\uFE0F",
            hints: [
              "Tea and strawberries\n\u8336\u548C\u8349\u8393",
              "C______ H________"
            ],
            answers: [
              "cameron highlands",
              "cameron",
              "\u91D1\u9A6C\u4ED1"
            ]
          },
          {
            prompt: "\u{1F412}\u{1FA9C}\u{1F987}",
            hints: [
              "272 steps\n272 \u7EA7\u697C\u68AF",
              "B___ C____"
            ],
            answers: [
              "batu caves",
              "\u9ED1\u98CE\u6D1E"
            ]
          },
          {
            prompt: "\u{1F3D9}\uFE0F\u{1F3D9}\uFE0F\u{1F303}",
            hints: [
              "Two of them\n\u6709\u4E24\u5EA7",
              "K___"
            ],
            answers: [
              "klcc",
              "twin towers",
              "petronas twin towers",
              "\u53CC\u5CF0\u5854"
            ]
          },
          {
            prompt: "\u{1F985}\u{1F3DD}\uFE0F\u{1F6CD}\uFE0F",
            hints: [
              "Duty free\n\u514D\u7A0E",
              "L_______"
            ],
            answers: [
              "langkawi",
              "\u6D6E\u7F57\u4EA4\u6021",
              "\u5170\u5361\u5A01"
            ]
          },
          {
            prompt: "\u2615\u{1F90D}\u{1F3DA}\uFE0F",
            hints: [
              "White coffee town\n\u767D\u5496\u5561\u4E4B\u4E61",
              "I___"
            ],
            answers: [
              "ipoh",
              "\u6021\u4FDD"
            ]
          },
          {
            prompt: "\u{1F309}\u{1F1F8}\u{1F1EC}\u{1F697}",
            hints: [
              "Jam every morning\n\u6BCF\u5929\u65E9\u4E0A\u585E\u8F66",
              "J____ B____"
            ],
            answers: [
              "johor bahru",
              "jb",
              "\u65B0\u5C71"
            ]
          },
          {
            prompt: "\u{1F309}\u{1F3DD}\uFE0F\u{1F35C}",
            hints: [
              "Best food, they say\n\u542C\u8BF4\u4E1C\u897F\u6700\u597D\u5403",
              "P_____"
            ],
            answers: [
              "penang",
              "\u69DF\u57CE"
            ]
          },
          {
            prompt: "\u{1F6B2}\u{1F338}\u{1F3F0}",
            hints: [
              "Trishaws and Jonker Street\n\u4E09\u8F6E\u8F66\u548C\u9E21\u573A\u8857",
              "M_____"
            ],
            answers: [
              "melaka",
              "malacca",
              "\u9A6C\u516D\u7532"
            ]
          },
          {
            prompt: "\u26F0\uFE0F\u{1F304}\u{1F9D7}",
            hints: [
              "Highest in Malaysia\n\u5927\u9A6C\u6700\u9AD8",
              "M____ K________"
            ],
            answers: [
              "mount kinabalu",
              "kinabalu",
              "gunung kinabalu",
              "\u795E\u5C71"
            ]
          },
          {
            prompt: "\u2708\uFE0F\u{1F9F3}\u{1F634}",
            hints: [
              "Arrive three hours early\n\u8981\u63D0\u65E9\u4E09\u5C0F\u65F6\u5230",
              "K___"
            ],
            answers: [
              "klia",
              "klia2",
              "airport"
            ]
          },
          {
            prompt: "\u{1F3A2}\u{1F30A}\u{1F9DC}",
            hints: [
              "Wet in Selangor\n\u5728\u96EA\u5170\u83AA\u73A9\u6C34",
              "S_____ L_____"
            ],
            answers: [
              "sunway lagoon",
              "sunway",
              "\u53CC\u5A01"
            ]
          }
        ],
        taglineZh: "\u4ED6\u53EA\u53D1\u8868\u60C5\uFF0C\u4ECE\u6765\u4E0D\u8BF4\u5728\u54EA\u91CC",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u8C1C\u9898",
          "\u5728\u624B\u673A\u4E0A\u8F93\u5165\u7B54\u6848",
          "\u8D8A\u5FEB\u731C\u4E2D\uFF0C\u5206\u6570\u8D8A\u9AD8"
        ],
        minutes: 4,
        ready: true,
        cat: "words"
      },
      {
        id: "emoji-carols",
        name: "Emoji Carols",
        nameZh: "\u8868\u60C5\u731C\u5723\u8BDE\u6B4C",
        type: "guess",
        icon: "\u{1F3B5}",
        tagline: "The mall has played these since November",
        rules: [
          "Look at the puzzle on the TV",
          "Type your answer on the phone",
          "Faster guesses score more"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "music",
          "seated",
          "shows"
        ],
        options: {
          rounds: 6,
          seconds: 30
        },
        content: [
          {
            prompt: "\u{1F514}\u{1F514}\u{1F514}",
            hints: [
              "Dashing through the snow\n\u5728\u96EA\u5730\u91CC\u5954\u8DD1",
              "J_____ B____"
            ],
            answers: [
              "jingle bells",
              "\u94C3\u513F\u54CD\u53EE\u5F53"
            ]
          },
          {
            prompt: "\u{1F92B}\u{1F319}",
            hints: [
              "All is calm\n\u4E00\u5207\u90FD\u5F88\u5B89\u9759",
              "S_____ N____"
            ],
            answers: [
              "silent night",
              "\u5E73\u5B89\u591C"
            ]
          },
          {
            prompt: "\u{1F534}\u{1F443}\u{1F98C}",
            hints: [
              "He had a very shiny nose\n\u4ED6\u7684\u9F3B\u5B50\u4F1A\u53D1\u4EAE",
              "R______"
            ],
            answers: [
              "rudolph the red nosed reindeer",
              "rudolph",
              "red nosed reindeer"
            ]
          },
          {
            prompt: "\u26C4\u{1F3A9}\u2728",
            hints: [
              "He came to life one day\n\u6709\u4E00\u5929\u4ED6\u6D3B\u8FC7\u6765\u4E86",
              "F_____"
            ],
            answers: [
              "frosty the snowman",
              "frosty"
            ]
          },
          {
            prompt: "\u{1F385}\u27A1\uFE0F\u{1F3D9}\uFE0F",
            hints: [
              "You better watch out\n\u4F60\u6700\u597D\u5C0F\u5FC3",
              "S____ C____ is..."
            ],
            answers: [
              "santa claus is coming to town",
              "santa is coming to town"
            ]
          },
          {
            prompt: "\u2B1C\u{1F384}",
            hints: [
              "Not in Malaysia\n\u5927\u9A6C\u6CA1\u6709",
              "W____ C________"
            ],
            answers: [
              "white christmas"
            ]
          },
          {
            prompt: "\u{1F600}\u27A1\uFE0F\u{1F30D}",
            hints: [
              "J__ to the W____"
            ],
            answers: [
              "joy to the world",
              "\u666E\u4E16\u6B22\u817E"
            ]
          },
          {
            prompt: "\u2B05\uFE0F\u{1F384}\u{1F494}",
            hints: [
              "I gave you my heart\n\u6211\u628A\u5FC3\u7ED9\u4E86\u4F60",
              "L___ C________"
            ],
            answers: [
              "last christmas"
            ]
          },
          {
            prompt: "\u{1F514}\u{1FAA8}",
            hints: [
              "It is a rock\n\u662F\u6447\u6EDA\u7684",
              "J_____ B___ R___"
            ],
            answers: [
              "jingle bell rock"
            ]
          },
          {
            prompt: "\u{1F64F}\u{1F384}\u{1F389}",
            hints: [
              "We W___ You a..."
            ],
            answers: [
              "we wish you a merry christmas"
            ]
          },
          {
            prompt: "\u{1F466}\u{1F941}",
            hints: [
              "Pa rum pum pum pum\n\u549A\u549A\u549A\u549A",
              "L_____ D______ B__"
            ],
            answers: [
              "little drummer boy",
              "the little drummer boy"
            ]
          },
          {
            prompt: "\u{1FAF5}\u{1F381}\u2764\uFE0F",
            hints: [
              "M_____ C____ wakes up every December",
              "All I W___..."
            ],
            answers: [
              "all i want for christmas is you",
              "all i want for christmas"
            ]
          }
        ],
        taglineZh: "\u5546\u573A\u4ECE\u5341\u4E00\u6708\u5C31\u64AD\u8FD9\u4E9B\u6B4C",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u8C1C\u9898",
          "\u5728\u624B\u673A\u4E0A\u8F93\u5165\u7B54\u6848",
          "\u8D8A\u5FEB\u731C\u4E2D\uFF0C\u5206\u6570\u8D8A\u9AD8"
        ],
        minutes: 4,
        ready: true,
        cat: "music"
      },
      {
        id: "emoji-chengyu",
        name: "Santa's Emoji Idioms",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u731C\u6210\u8BED",
        type: "guess",
        icon: "\u{1F004}",
        tagline: "Your Chinese teacher is watching",
        rules: [
          "Look at the emoji on the TV",
          "Type the idiom, in Chinese or pinyin",
          "Faster guesses score more"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "seated",
          "chinese"
        ],
        options: {
          rounds: 5,
          seconds: 40
        },
        content: [
          {
            prompt: "\u{1F3A8}\u{1F40D}\u{1F9B6}",
            hints: [
              "Too much detail\n\u591A\u6B64\u4E00\u4E3E",
              "\u753B _ _ \u8DB3"
            ],
            answers: [
              "\u753B\u86C7\u6DFB\u8DB3",
              "hua she tian zu",
              "draw a snake and add feet"
            ]
          },
          {
            prompt: "\u{1F449}\u{1F42E}\u{1F3B9}",
            hints: [
              "The audience does not understand\n\u542C\u7684\u4EBA\u4E0D\u61C2",
              "\u5BF9 _ _ \u7434"
            ],
            answers: [
              "\u5BF9\u725B\u5F39\u7434",
              "dui niu tan qin",
              "play the piano to a cow"
            ]
          },
          {
            prompt: "\u{1F434}\u{1F3C1}\u{1F3C6}",
            hints: [
              "A wish for quick success\n\u795D\u4F60\u5F88\u5FEB\u6210\u529F",
              "\u9A6C _ _ \u529F"
            ],
            answers: [
              "\u9A6C\u5230\u6210\u529F",
              "ma dao cheng gong"
            ]
          },
          {
            prompt: "\u{1F42F}\u27A1\uFE0F\u{1F40D}",
            hints: [
              "Great start, weak ending\n\u5F00\u5934\u5F88\u597D\uFF0C\u7ED3\u5C3E\u5F88\u5F31",
              "\u864E _ _ \u5C3E"
            ],
            answers: [
              "\u864E\u5934\u86C7\u5C3E",
              "hu tou she wei"
            ]
          },
          {
            prompt: "1\uFE0F\u20E3\u{1FAA8}\u{1F426}\u{1F426}",
            hints: [
              "Two for one\n\u4E00\u6B21\u5F97\u5230\u4E24\u4E2A",
              "\u4E00 _ _ \u9E1F"
            ],
            answers: [
              "\u4E00\u77F3\u4E8C\u9E1F",
              "yi shi er niao",
              "one stone two birds",
              "kill two birds with one stone"
            ]
          },
          {
            prompt: "\u{1F333}\u{1F440}\u{1F430}",
            hints: [
              "Waiting for luck\n\u7B49\u8FD0\u6C14\u4E0A\u95E8",
              "\u5B88 _ _ \u5154"
            ],
            answers: [
              "\u5B88\u682A\u5F85\u5154",
              "shou zhu dai tu"
            ]
          },
          {
            prompt: "\u{1F432}\u{1F434}\u{1F4AA}",
            hints: [
              "A CNY wish for energy\n\u795D\u4EBA\u7CBE\u529B\u5145\u6C9B",
              "\u9F99 _ _ \u795E"
            ],
            answers: [
              "\u9F99\u9A6C\u7CBE\u795E",
              "long ma jing shen"
            ]
          },
          {
            prompt: "\u{1F4C5}\u{1F4C5}\u{1F41F}",
            hints: [
              "A CNY wish at dinner\n\u56E2\u5706\u996D\u7684\u795D\u798F",
              "\u5E74 _ _ \u4F59"
            ],
            answers: [
              "\u5E74\u5E74\u6709\u4F59",
              "nian nian you yu"
            ]
          },
          {
            prompt: "\u{1F414}\u{1F54A}\uFE0F\u{1F436}\u{1F998}",
            hints: [
              "Total chaos\n\u4E71\u6210\u4E00\u56E2",
              "\u9E21 _ _ \u8DF3"
            ],
            answers: [
              "\u9E21\u98DE\u72D7\u8DF3",
              "ji fei gou tiao"
            ]
          },
          {
            prompt: "\u{1F98A}\u{1F42F}\u{1F60E}",
            hints: [
              "Borrowing someone's power\n\u501F\u522B\u4EBA\u7684\u5A01\u98CE",
              "\u72D0 _ _ \u5A01"
            ],
            answers: [
              "\u72D0\u5047\u864E\u5A01",
              "hu jia hu wei"
            ]
          }
        ],
        taglineZh: "\u4F60\u7684\u534E\u6587\u8001\u5E08\u5728\u770B\u7740\u4F60",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u8868\u60C5",
          "\u8F93\u5165\u6210\u8BED\uFF0C\u4E2D\u6587\u6216\u62FC\u97F3\u90FD\u53EF\u4EE5",
          "\u8D8A\u5FEB\u731C\u4E2D\uFF0C\u5206\u6570\u8D8A\u9AD8"
        ],
        minutes: 4,
        ready: true,
        cat: "words"
      },
      {
        id: "jumbled-rojak",
        name: "Jumbled Christmas Rojak",
        nameZh: "\u5723\u8BDE\u5B57\u6BCD\u7F57\u60F9",
        type: "guess",
        icon: "\u{1F957}",
        tagline: "The elves mixed up all the letters",
        rules: [
          "Look at the puzzle on the TV",
          "Type your answer on the phone",
          "Faster guesses score more"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "seated"
        ],
        options: {
          rounds: 6,
          seconds: 30
        },
        content: [
          {
            prompt: "TAASY",
            hints: [
              "On a stick\n\u4E32\u5728\u68CD\u5B50\u4E0A",
              "Starts with S\nS \u5F00\u5934"
            ],
            answers: [
              "satay"
            ]
          },
          {
            prompt: "ADRINU",
            hints: [
              "Thorny\n\u6709\u523A",
              "Starts with D\nD \u5F00\u5934"
            ],
            answers: [
              "durian"
            ]
          },
          {
            prompt: "MGJONHA",
            hints: [
              "Four players\n\u56DB\u4E2A\u4EBA\u73A9",
              "Starts with M\nM \u5F00\u5934"
            ],
            answers: [
              "mahjong"
            ]
          },
          {
            prompt: "ETLNRNA",
            hints: [
              "It glows\n\u4F1A\u53D1\u5149",
              "Starts with L\nL \u5F00\u5934"
            ],
            answers: [
              "lantern"
            ]
          },
          {
            prompt: "ROKJA",
            hints: [
              "A mixed-up salad\n\u6DF7\u5728\u4E00\u8D77\u7684\u6C99\u62C9",
              "Starts with R\nR \u5F00\u5934"
            ],
            answers: [
              "rojak"
            ]
          },
          {
            prompt: "PAUKMNG",
            hints: [
              "Where Grandma lives\n\u963F\u5B37\u4F4F\u7684\u5730\u65B9",
              "Starts with K\nK \u5F00\u5934"
            ],
            answers: [
              "kampung"
            ]
          },
          {
            prompt: "EDERIRNE",
            hints: [
              "It pulls a sleigh\n\u62C9\u96EA\u6A47\u7684",
              "Starts with R\nR \u5F00\u5934"
            ],
            answers: [
              "reindeer"
            ]
          },
          {
            prompt: "MNWNAOS",
            hints: [
              "He will not last here\n\u4ED6\u5728\u8FD9\u91CC\u6D3B\u4E0D\u4E45",
              "Starts with S\nS \u5F00\u5934"
            ],
            answers: [
              "snowman"
            ]
          },
          {
            prompt: "NLECOD",
            hints: [
              "Cold and green\n\u51B0\u7684\u3001\u7EFF\u7684",
              "Starts with C\nC \u5F00\u5934"
            ],
            answers: [
              "cendol"
            ]
          },
          {
            prompt: "APIOHP",
            hints: [
              "Rolled up\n\u5377\u8D77\u6765\u7684",
              "Starts with P\nP \u5F00\u5934"
            ],
            answers: [
              "popiah"
            ]
          },
          {
            prompt: "EPNSTRE",
            hints: [
              "It has a bow\n\u6709\u8774\u8776\u7ED3",
              "Starts with P\nP \u5F00\u5934"
            ],
            answers: [
              "present"
            ]
          },
          {
            prompt: "EWPMAREN",
            hints: [
              "Two words, noodles\n\u4E24\u4E2A\u8BCD\uFF0C\u662F\u9762",
              "Starts with P\nP \u5F00\u5934"
            ],
            answers: [
              "prawn mee"
            ]
          },
          {
            prompt: "FUUCRRYPF",
            hints: [
              "Two words, fried\n\u4E24\u4E2A\u8BCD\uFF0C\u70B8\u7684",
              "Starts with C\nC \u5F00\u5934"
            ],
            answers: [
              "curry puff"
            ]
          },
          {
            prompt: "NNDAAP",
            hints: [
              "A green leaf\n\u7EFF\u8272\u7684\u53F6\u5B50",
              "Starts with P\nP \u5F00\u5934"
            ],
            answers: [
              "pandan"
            ]
          }
        ],
        taglineZh: "\u7CBE\u7075\u628A\u5B57\u6BCD\u90FD\u6405\u4E71\u4E86",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u8C1C\u9898",
          "\u5728\u624B\u673A\u4E0A\u8F93\u5165\u7B54\u6848",
          "\u8D8A\u5FEB\u731C\u4E2D\uFF0C\u5206\u6570\u8D8A\u9AD8"
        ],
        minutes: 4,
        ready: true,
        cat: "words"
      },
      {
        id: "santa-ate-the-vowels",
        name: "Santa Ate the Vowels",
        nameZh: "\u5143\u97F3\u4E0D\u89C1\u4E86",
        type: "guess",
        icon: "\u{1F170}\uFE0F",
        tagline: "He was hungry after the flight",
        rules: [
          "Look at the puzzle on the TV",
          "Type your answer on the phone",
          "Faster guesses score more"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "seated"
        ],
        options: {
          rounds: 6,
          seconds: 25
        },
        content: [
          {
            prompt: "N S L M K",
            hints: [
              "Breakfast, lunch and dinner\n\u65E9\u5348\u665A\u90FD\u5403",
              "2 words\n2 \u4E2A\u8BCD"
            ],
            answers: [
              "nasi lemak"
            ]
          },
          {
            prompt: "S N T C L S",
            hints: [
              "The boss\n\u8001\u677F",
              "2 words\n2 \u4E2A\u8BCD"
            ],
            answers: [
              "santa claus"
            ]
          },
          {
            prompt: "K P T M",
            hints: [
              "Where uncles meet\n\u5B89\u54E5\u805A\u4F1A\u7684\u5730\u65B9",
              "1 word\n1 \u4E2A\u8BCD"
            ],
            answers: [
              "kopitiam"
            ]
          },
          {
            prompt: "C H R S T M S T R",
            hints: [
              "In every mall\n\u6BCF\u4E2A\u5546\u573A\u90FD\u6709",
              "2 words\n2 \u4E2A\u8BCD"
            ],
            answers: [
              "christmas tree"
            ]
          },
          {
            prompt: "C H R K W Y T W",
            hints: [
              "Three words, fried\n\u4E09\u4E2A\u8BCD\uFF0C\u7092\u7684",
              "3 words\n3 \u4E2A\u8BCD"
            ],
            answers: [
              "char kway teow"
            ]
          },
          {
            prompt: "P S R M L M",
            hints: [
              "Night time\n\u665A\u4E0A\u624D\u6709",
              "2 words\n2 \u4E2A\u8BCD"
            ],
            answers: [
              "pasar malam"
            ]
          },
          {
            prompt: "J N G L B L L S",
            hints: [
              "A song\n\u4E00\u9996\u6B4C",
              "2 words\n2 \u4E2A\u8BCD"
            ],
            answers: [
              "jingle bells"
            ]
          },
          {
            prompt: "K L L M P R",
            hints: [
              "The capital\n\u9996\u90FD",
              "2 words\n2 \u4E2A\u8BCD"
            ],
            answers: [
              "kuala lumpur"
            ]
          },
          {
            prompt: "L N D N C",
            hints: [
              "Drums\n\u6709\u9F13\u58F0",
              "2 words\n2 \u4E2A\u8BCD"
            ],
            answers: [
              "lion dance"
            ]
          },
          {
            prompt: "F R Y L G H T S",
            hints: [
              "Always tangled\n\u603B\u662F\u7F20\u5728\u4E00\u8D77",
              "2 words\n2 \u4E2A\u8BCD"
            ],
            answers: [
              "fairy lights"
            ]
          },
          {
            prompt: "T R F F C J M",
            hints: [
              "Daily life\n\u6BCF\u5929\u90FD\u6709",
              "2 words\n2 \u4E2A\u8BCD"
            ],
            answers: [
              "traffic jam"
            ]
          },
          {
            prompt: "P N P P L T R T",
            hints: [
              "One is never enough\n\u5403\u4E00\u4E2A\u4E0D\u591F",
              "2 words\n2 \u4E2A\u8BCD"
            ],
            answers: [
              "pineapple tart"
            ]
          }
        ],
        taglineZh: "\u4ED6\u98DE\u5B8C\u592A\u997F\uFF0C\u628A\u5143\u97F3\u5403\u6389\u4E86",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u8C1C\u9898",
          "\u5728\u624B\u673A\u4E0A\u8F93\u5165\u7B54\u6848",
          "\u8D8A\u5FEB\u731C\u4E2D\uFF0C\u5206\u6570\u8D8A\u9AD8"
        ],
        minutes: 4,
        ready: true,
        cat: "words"
      },
      {
        id: "posh-menu",
        name: "Santa's Posh Menu",
        nameZh: "\u9AD8\u7EA7\u5723\u8BDE\u83DC\u5355",
        type: "guess",
        icon: "\u{1F9D0}",
        tagline: "Hawker food, five-star Christmas description",
        rules: [
          "Look at the puzzle on the TV",
          "Type your answer on the phone",
          "Faster guesses score more"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "funny",
          "seated",
          "food"
        ],
        options: {
          rounds: 5,
          seconds: 35
        },
        content: [
          {
            prompt: "Coconut-steamed grains with fiery relish, crisp anchovies and egg\n\u6930\u9999\u84B8\u7C73\u996D\uFF0C\u914D\u706B\u8FA3\u9171\u3001\u9999\u8106\u6C5F\u9C7C\u4ED4\u548C\u86CB",
            hints: [
              "RM2.50 in a packet\n\u4E00\u5305 RM2.50",
              "N___ L____"
            ],
            answers: [
              "nasi lemak",
              "\u6930\u6D46\u996D"
            ]
          },
          {
            prompt: "Charcoal-seared rice ribbons with cockles\n\u70AD\u706B\u9999\u714E\u7C73\u5E26\uFF0C\u914D\u9C9C\u86E4",
            hints: [
              "From Penang\n\u6765\u81EA\u69DF\u57CE",
              "C___ K___ T___"
            ],
            answers: [
              "char kway teow",
              "char koay teow",
              "ckt",
              "\u7092\u7CBF\u6761"
            ]
          },
          {
            prompt: "Slow-simmered pork ribs in a medicinal broth\n\u836F\u6750\u6162\u7096\u6392\u9AA8",
            hints: [
              "Klang\n\u5DF4\u751F",
              "B__ K__ T__"
            ],
            answers: [
              "bak kut teh",
              "bkt",
              "\u8089\u9AA8\u8336"
            ]
          },
          {
            prompt: "Hand-flung flatbread with lentil dip\n\u624B\u629B\u8584\u997C\uFF0C\u914D\u6241\u8C46\u9171",
            hints: [
              "Mamak\n\u561B\u561B\u6863",
              "R___ C____"
            ],
            answers: [
              "roti canai",
              "roti",
              "\u5370\u5EA6\u714E\u997C"
            ]
          },
          {
            prompt: "Alpine shaved ice with sweetcorn, red beans and rose syrup\n\u96EA\u5C71\u5228\u51B0\uFF0C\u914D\u7389\u7C73\u3001\u7EA2\u8C46\u548C\u73AB\u7470\u7CD6\u6D46",
            hints: [
              "ABC",
              "A__ K_____"
            ],
            answers: [
              "ais kacang",
              "abc",
              "air batu campur",
              "\u7EA2\u8C46\u51B0"
            ]
          },
          {
            prompt: "Aerated black tea with sweetened cream\n\u624B\u5DE5\u8D77\u6CE1\u7EA2\u8336\uFF0C\u914D\u751C\u5976",
            hints: [
              "Pulled\n\u7528\u62C9\u7684",
              "T__ T____"
            ],
            answers: [
              "teh tarik",
              "\u62C9\u8336"
            ]
          },
          {
            prompt: "Poached chicken on fragrant grains\n\u6D78\u716E\u5AE9\u9E21\uFF0C\u914D\u9999\u6CB9\u7C73\u996D",
            hints: [
              "Hainan\n\u6D77\u5357",
              "C______ R___"
            ],
            answers: [
              "chicken rice",
              "hainanese chicken rice",
              "\u9E21\u996D"
            ]
          },
          {
            prompt: "Skewered meats kissed by flame, peanut emulsion\n\u70AD\u706B\u543B\u8FC7\u7684\u8089\u4E32\uFF0C\u914D\u82B1\u751F\u6D53\u9171",
            hints: [
              "Sold by the stick\n\u4E00\u652F\u4E00\u652F\u5356",
              "S____"
            ],
            answers: [
              "satay",
              "\u6C99\u7239"
            ]
          },
          {
            prompt: "Raw fish salad launched by a family with sticks\n\u5168\u5BB6\u7528\u7B77\u5B50\u629B\u8D77\u7684\u751F\u9C7C\u6C99\u62C9",
            hints: [
              "Huat ah\n\u53D1\u554A",
              "Y__ S___"
            ],
            answers: [
              "yee sang",
              "yu sheng",
              "lou sang",
              "\u9C7C\u751F",
              "\u635E\u751F"
            ]
          },
          {
            prompt: "Coconut egg preserve and cold butter on charred bread\n\u6930\u9999\u86CB\u9171\u548C\u51B7\u725B\u6CB9\uFF0C\u914D\u70AD\u70E4\u9762\u5305",
            hints: [
              "Kopitiam\n\u8336\u5BA4",
              "K___ T____"
            ],
            answers: [
              "kaya toast",
              "roti kaya",
              "\u5496\u6930\u5410\u53F8"
            ]
          }
        ],
        taglineZh: "\u5C0F\u8D29\u7F8E\u98DF\uFF0C\u4E94\u661F\u7EA7\u5723\u8BDE\u4ECB\u7ECD",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u8C1C\u9898",
          "\u5728\u624B\u673A\u4E0A\u8F93\u5165\u7B54\u6848",
          "\u8D8A\u5FEB\u731C\u4E2D\uFF0C\u5206\u6570\u8D8A\u9AD8"
        ],
        minutes: 4,
        ready: true,
        cat: "words"
      },
      {
        id: "three-clues",
        name: "Three Clues Under the Tree",
        nameZh: "\u5723\u8BDE\u6811\u4E0B\u4E09\u6761\u7EBF\u7D22",
        type: "guess",
        icon: "\u{1F50E}",
        tagline: "The clues get easier, the points get smaller",
        rules: [
          "Read the first clue on the TV",
          "Type your guess any time",
          "Fewer clues used means more points"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "seated"
        ],
        options: {
          rounds: 5,
          seconds: 35
        },
        content: [
          {
            prompt: "I work one night a year.\n\u6211\u4E00\u5E74\u53EA\u4E0A\u4E00\u665A\u7684\u73ED\u3002",
            hints: [
              "I am too hot in Malaysia\n\u5728\u5927\u9A6C\u6211\u4F1A\u70ED\u6B7B",
              "I say ho ho ho\n\u6211\u4F1A\u8BF4 ho ho ho"
            ],
            answers: [
              "santa",
              "santa claus",
              "father christmas",
              "\u5723\u8BDE\u8001\u4EBA"
            ]
          },
          {
            prompt: "I dance but I am not a dancer.\n\u6211\u4F1A\u8DF3\u821E\uFF0C\u4F46\u4E0D\u662F\u821E\u8E48\u5458\u3002",
            hints: [
              "I need two people inside me\n\u91CC\u9762\u8981\u6709\u4E24\u4E2A\u4EBA",
              "I eat lettuce\n\u6211\u5403\u751F\u83DC"
            ],
            answers: [
              "lion dance",
              "lion",
              "\u821E\u72EE"
            ]
          },
          {
            prompt: "I am not allowed in hotels.\n\u9152\u5E97\u4E0D\u8BA9\u6211\u8FDB\u3002",
            hints: [
              "People love me or run away\n\u6709\u4EBA\u7231\u6211\uFF0C\u6709\u4EBA\u5FEB\u8DD1",
              "I have thorns\n\u6211\u6709\u523A"
            ],
            answers: [
              "durian",
              "\u69B4\u83B2"
            ]
          },
          {
            prompt: "I am built with 13 and won with 14.\n\u5341\u4E09\u5F20\u5F00\u59CB\uFF0C\u5341\u56DB\u5F20\u8D62\u3002",
            hints: [
              "Four people sit around me\n\u56DB\u4E2A\u4EBA\u56F4\u7740\u6211\u5750",
              "I am noisy when shuffled\n\u6D17\u7684\u65F6\u5019\u5F88\u5435"
            ],
            answers: [
              "mahjong",
              "\u9EBB\u5C06"
            ]
          },
          {
            prompt: "I have a cold job and no feet.\n\u6211\u7684\u5DE5\u4F5C\u5F88\u51B7\uFF0C\u800C\u4E14\u6CA1\u6709\u811A\u3002",
            hints: [
              "I would last two minutes in KL\n\u5728\u5409\u9686\u5761\u6211\u6491\u4E0D\u5230\u4E24\u5206\u949F",
              "I have a carrot nose\n\u6211\u6709\u7EA2\u841D\u535C\u9F3B\u5B50"
            ],
            answers: [
              "snowman",
              "a snowman",
              "\u96EA\u4EBA"
            ]
          },
          {
            prompt: "I am red and people pretend not to look inside.\n\u6211\u662F\u7EA2\u7684\uFF0C\u5927\u5BB6\u5047\u88C5\u4E0D\u770B\u91CC\u9762\u3002",
            hints: [
              "Married people give me\n\u7ED3\u4E86\u5A5A\u7684\u4EBA\u4F1A\u7ED9\u6211",
              "I hold money\n\u91CC\u9762\u6709\u94B1"
            ],
            answers: [
              "ang pow",
              "angpow",
              "ang pao",
              "\u7EA2\u5305"
            ]
          },
          {
            prompt: "I have two legs, but I am a building.\n\u6211\u6709\u4E24\u53EA\u811A\uFF0C\u4F46\u6211\u662F\u5927\u697C\u3002",
            hints: [
              "I was once the tallest in the world\n\u6211\u66FE\u7ECF\u662F\u4E16\u754C\u6700\u9AD8",
              "There is a bridge on floors 41 and 42\n41 \u548C 42 \u697C\u6709\u4E00\u5EA7\u6865"
            ],
            answers: [
              "klcc",
              "petronas twin towers",
              "twin towers",
              "\u53CC\u5CF0\u5854"
            ]
          },
          {
            prompt: "I am boiled, dipped, and shared by the whole table.\n\u6211\u6EDA\u7740\uFF0C\u5927\u5BB6\u90FD\u628A\u4E1C\u897F\u653E\u8FDB\u6765\u3002",
            hints: [
              "Everybody loses their fish ball in me\n\u6BCF\u4E2A\u4EBA\u7684\u9C7C\u4E38\u90FD\u5728\u8FD9\u91CC\u4E0D\u89C1",
              "I am a pot\n\u6211\u662F\u4E00\u4E2A\u9505"
            ],
            answers: [
              "steamboat",
              "hotpot",
              "hot pot",
              "\u706B\u9505"
            ]
          },
          {
            prompt: "I am eaten when the moon is round.\n\u6708\u4EAE\u5706\u7684\u65F6\u5019\u5927\u5BB6\u5403\u6211\u3002",
            hints: [
              "I am sweet and heavy\n\u6211\u53C8\u751C\u53C8\u817B",
              "I may have an egg yolk inside\n\u91CC\u9762\u53EF\u80FD\u6709\u86CB\u9EC4"
            ],
            answers: [
              "mooncake",
              "moon cake",
              "\u6708\u997C"
            ]
          },
          {
            prompt: "I was laughed at by my colleagues.\n\u6211\u7684\u540C\u4E8B\u66FE\u7ECF\u7B11\u6211\u3002",
            hints: [
              "I led the team on a foggy night\n\u8D77\u96FE\u7684\u665A\u4E0A\u6211\u5E26\u961F",
              "My nose is red\n\u6211\u7684\u9F3B\u5B50\u662F\u7EA2\u7684"
            ],
            answers: [
              "rudolph",
              "rudolph the red nosed reindeer"
            ]
          }
        ],
        taglineZh: "\u63D0\u793A\u8D8A\u6765\u8D8A\u5BB9\u6613\uFF0C\u5206\u6570\u8D8A\u6765\u8D8A\u5C11",
        rulesZh: [
          "\u5148\u770B\u7535\u89C6\u4E0A\u7684\u7B2C\u4E00\u6761\u7EBF\u7D22",
          "\u968F\u65F6\u53EF\u4EE5\u8F93\u5165\u7B54\u6848",
          "\u7528\u8D8A\u5C11\u7EBF\u7D22\uFF0C\u5206\u6570\u8D8A\u9AD8"
        ],
        minutes: 4,
        ready: true,
        cat: "words"
      },
      {
        id: "short-form",
        name: "Short Form",
        nameZh: "\u7F29\u5199\u6311\u6218",
        type: "guess",
        icon: "\u{1F520}",
        tagline: "We shorten everything, but do you know why?",
        rules: [
          "Look at the puzzle on the TV",
          "Type your answer on the phone",
          "Faster guesses score more"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "seated",
          "local"
        ],
        options: {
          rounds: 6,
          seconds: 30
        },
        content: [
          {
            prompt: "KLCC",
            hints: [
              "A place with two towers\n\u6709\u4E24\u5EA7\u9AD8\u5854\u7684\u5730\u65B9",
              "Kuala Lumpur C___ C_____"
            ],
            answers: [
              "kuala lumpur city centre",
              "kuala lumpur city center"
            ]
          },
          {
            prompt: "LRT",
            hints: [
              "A train\n\u706B\u8F66",
              "Light R___ T______"
            ],
            answers: [
              "light rail transit"
            ]
          },
          {
            prompt: "SPM",
            hints: [
              "An exam\n\u4E00\u4E2A\u8003\u8BD5",
              "Sijil P________ M_______"
            ],
            answers: [
              "sijil pelajaran malaysia"
            ]
          },
          {
            prompt: "TNB",
            hints: [
              "They send you a bill\n\u4ED6\u4EEC\u4F1A\u5BC4\u8D26\u5355\u7ED9\u4F60",
              "Tenaga N_______ B_____"
            ],
            answers: [
              "tenaga nasional berhad"
            ]
          },
          {
            prompt: "EPF",
            hints: [
              "Your money, later\n\u4F60\u7684\u94B1\uFF0C\u4EE5\u540E\u624D\u62FF",
              "Employees P________ F___"
            ],
            answers: [
              "employees provident fund"
            ]
          },
          {
            prompt: "MCO",
            hints: [
              "We stayed home\n\u6211\u4EEC\u90FD\u5F85\u5728\u5BB6\u91CC",
              "Movement C______ O____"
            ],
            answers: [
              "movement control order"
            ]
          },
          {
            prompt: "PJ",
            hints: [
              "A city near KL\n\u5409\u9686\u5761\u65C1\u8FB9\u7684\u57CE\u5E02",
              "P_______ J___"
            ],
            answers: [
              "petaling jaya"
            ]
          },
          {
            prompt: "KTM",
            hints: [
              "An old railway\n\u5F88\u8001\u7684\u94C1\u8DEF",
              "Keretapi T____ M_____"
            ],
            answers: [
              "keretapi tanah melayu"
            ]
          },
          {
            prompt: "BKT",
            hints: [
              "You can eat it\n\u53EF\u4EE5\u5403\u7684",
              "Bak ..."
            ],
            answers: [
              "bak kut teh",
              "\u8089\u9AA8\u8336"
            ]
          },
          {
            prompt: "ABC",
            hints: [
              "You can eat it, cold\n\u53EF\u4EE5\u5403\u7684\uFF0C\u51B0\u7684",
              "Air B___ C_____"
            ],
            answers: [
              "air batu campur"
            ]
          },
          {
            prompt: "KK",
            hints: [
              "A city in Sabah\n\u6C99\u5DF4\u7684\u57CE\u5E02",
              "Kota K________"
            ],
            answers: [
              "kota kinabalu"
            ]
          },
          {
            prompt: "OTW",
            hints: [
              "What late people type\n\u8FDF\u5230\u7684\u4EBA\u4F1A\u53D1\u7684",
              "On ..."
            ],
            answers: [
              "on the way"
            ]
          }
        ],
        taglineZh: "\u6211\u4EEC\u4EC0\u4E48\u90FD\u7F29\u5199\uFF0C\u4F60\u77E5\u9053\u5168\u540D\u5417\uFF1F",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u8C1C\u9898",
          "\u5728\u624B\u673A\u4E0A\u8F93\u5165\u7B54\u6848",
          "\u8D8A\u5FEB\u731C\u4E2D\uFF0C\u5206\u6570\u8D8A\u9AD8"
        ],
        minutes: 4,
        ready: true,
        cat: "words"
      },
      {
        id: "missing-link",
        name: "The Missing Link",
        nameZh: "\u627E\u5171\u540C\u5B57",
        type: "guess",
        icon: "\u{1F517}",
        tagline: "One word fits all three",
        rules: [
          "Look at the puzzle on the TV",
          "Type your answer on the phone",
          "Faster guesses score more"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "seated"
        ],
        options: {
          rounds: 5,
          seconds: 30
        },
        content: [
          {
            prompt: "Curry ____, prawn ____, pan ____",
            hints: [
              "Noodles\n\u9762",
              "M__"
            ],
            answers: [
              "mee",
              "\u9762"
            ]
          },
          {
            prompt: "Ice ____, coconut ____, face ____",
            hints: [
              "Creamy\n\u6ED1\u6ED1\u7684",
              "C____"
            ],
            answers: [
              "cream"
            ]
          },
          {
            prompt: "Christmas ____, durian ____, family ____",
            hints: [
              "It has branches\n\u6709\u6811\u679D",
              "T___"
            ],
            answers: [
              "tree"
            ]
          },
          {
            prompt: "____ dance, ____ King, sea ____",
            hints: [
              "Roar\n\u543C\uFF01",
              "L___"
            ],
            answers: [
              "lion"
            ]
          },
          {
            prompt: "Moon____, birthday ____, log ____",
            hints: [
              "Sweet\n\u751C\u7684",
              "C___"
            ],
            answers: [
              "cake"
            ]
          },
          {
            prompt: "Snow____, ice____, police____",
            hints: [
              "A person\n\u4E00\u4E2A\u4EBA",
              "M__"
            ],
            answers: [
              "man"
            ]
          },
          {
            prompt: "Fire____, Christmas ____, cream ____",
            hints: [
              "Goes bang, or crunch\n\u4F1A\u7830\u4E00\u58F0\uFF0C\u6216\u5F88\u8106",
              "C______"
            ],
            answers: [
              "cracker",
              "crackers"
            ]
          },
          {
            prompt: "____ boat, ____ fruit, Komodo ____",
            hints: [
              "Mythical\n\u795E\u8BDD\u91CC\u7684",
              "D_____"
            ],
            answers: [
              "dragon"
            ]
          },
          {
            prompt: "Batu ____, dark ____, bat ____",
            hints: [
              "Go inside\n\u8D70\u8FDB\u53BB",
              "C____"
            ],
            answers: [
              "caves",
              "cave"
            ]
          },
          {
            prompt: "Night ____, stock ____, super____",
            hints: [
              "Buy things\n\u4E70\u4E1C\u897F\u7684\u5730\u65B9",
              "M_____"
            ],
            answers: [
              "market"
            ]
          }
        ],
        taglineZh: "\u627E\u4E00\u4E2A\u5B57\uFF0C\u4E09\u4E2A\u7A7A\u683C\u90FD\u9002\u5408",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u8C1C\u9898",
          "\u5728\u624B\u673A\u4E0A\u8F93\u5165\u7B54\u6848",
          "\u8D8A\u5FEB\u731C\u4E2D\uFF0C\u5206\u6570\u8D8A\u9AD8"
        ],
        minutes: 4,
        ready: true,
        cat: "words"
      },
      {
        id: "reverse-gear",
        name: "Sleigh Gostan!",
        nameZh: "\u96EA\u6A47\u5012\u9000",
        type: "guess",
        icon: "\u23EA",
        tagline: "The sleigh is reversing and so are the words",
        rules: [
          "Look at the puzzle on the TV",
          "Type your answer on the phone",
          "Faster guesses score more"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "seated",
          "local"
        ],
        options: {
          rounds: 6,
          seconds: 20
        },
        content: [
          {
            prompt: "GNANEP",
            hints: [
              "An island\n\u4E00\u4E2A\u5C9B",
              "Starts with P\nP \u5F00\u5934"
            ],
            answers: [
              "penang"
            ]
          },
          {
            prompt: "MAITIPOK",
            hints: [
              "Drinks and gossip\n\u559D\u4E1C\u897F\u548C\u8BB2\u516B\u5366",
              "Starts with K\nK \u5F00\u5934"
            ],
            answers: [
              "kopitiam"
            ]
          },
          {
            prompt: "ATNAS",
            hints: [
              "Ho ho ho",
              "Starts with S\nS \u5F00\u5934"
            ],
            answers: [
              "santa"
            ]
          },
          {
            prompt: "LABMAS",
            hints: [
              "Spicy\n\u8FA3\u7684",
              "Starts with S\nS \u5F00\u5934"
            ],
            answers: [
              "sambal"
            ]
          },
          {
            prompt: "AKALEM",
            hints: [
              "Historic\n\u6709\u5386\u53F2",
              "Starts with M\nM \u5F00\u5934"
            ],
            answers: [
              "melaka"
            ]
          },
          {
            prompt: "RAPILES",
            hints: [
              "On your feet\n\u5728\u4F60\u811A\u4E0A",
              "Starts with S\nS \u5F00\u5934"
            ],
            answers: [
              "selipar"
            ]
          },
          {
            prompt: "WOPGNA",
            hints: [
              "Red\n\u7EA2\u8272",
              "Starts with A\nA \u5F00\u5934"
            ],
            answers: [
              "angpow"
            ]
          },
          {
            prompt: "HGIELS",
            hints: [
              "Santa's ride\n\u5723\u8BDE\u8001\u4EBA\u7684\u8F66",
              "Starts with S\nS \u5F00\u5934"
            ],
            answers: [
              "sleigh"
            ]
          },
          {
            prompt: "SKCITSPOHC",
            hints: [
              "A pair\n\u4E00\u53CC",
              "Starts with C\nC \u5F00\u5934"
            ],
            answers: [
              "chopsticks"
            ]
          },
          {
            prompt: "ASKAL",
            hints: [
              "Noodles\n\u9762",
              "Starts with L\nL \u5F00\u5934"
            ],
            answers: [
              "laksa"
            ]
          },
          {
            prompt: "KAMAM",
            hints: [
              "Open late\n\u5F00\u5230\u5F88\u665A",
              "Starts with M\nM \u5F00\u5934"
            ],
            answers: [
              "mamak"
            ]
          },
          {
            prompt: "GNIKCOTS",
            hints: [
              "Hang it up\n\u6302\u8D77\u6765",
              "Starts with S\nS \u5F00\u5934"
            ],
            answers: [
              "stocking"
            ]
          }
        ],
        taglineZh: "\u96EA\u6A47\u5728\u5012\u9000\uFF0C\u5B57\u4E5F\u5728\u5012\u9000",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u8C1C\u9898",
          "\u5728\u624B\u673A\u4E0A\u8F93\u5165\u7B54\u6848",
          "\u8D8A\u5FEB\u731C\u4E2D\uFF0C\u5206\u6570\u8D8A\u9AD8"
        ],
        minutes: 3,
        ready: true,
        cat: "words"
      },
      {
        id: "malaysia-by-numbers",
        name: "Santa Counts Malaysia",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u6570\u5927\u9A6C",
        type: "number",
        icon: "\u{1F522}",
        tagline: "Closest guess wins",
        rules: [
          "Read the question on the TV",
          "Type your best guess",
          "Closest wins, exact scores a bonus"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "calm",
          "seated",
          "local"
        ],
        options: {
          rounds: 5,
          seconds: 25
        },
        content: [
          {
            q: "How many steps lead up to Batu Caves?\n\u9ED1\u98CE\u6D1E\u6709\u51E0\u7EA7\u697C\u68AF\uFF1F",
            answer: 272,
            unit: "steps\n\u7EA7"
          },
          {
            q: "How many floors does each Petronas Twin Tower have?\n\u6BCF\u5EA7\u53CC\u5CF0\u5854\u6709\u51E0\u5C42\uFF1F",
            answer: 88,
            unit: "floors\n\u5C42"
          },
          {
            q: "How many metres high is Mount Kinabalu?\n\u795E\u5C71\u6709\u51E0\u7C73\u9AD8\uFF1F",
            answer: 4095,
            unit: "metres\n\u7C73"
          },
          {
            q: "About how many metres tall is Merdeka 118?\n\u9ED8\u8FEA\u5361 118 \u5927\u7EA6\u51E0\u7C73\u9AD8\uFF1F",
            answer: 679,
            unit: "metres\n\u7C73"
          },
          {
            q: "How many tiles are in a full Chinese mahjong set, with flowers and seasons?\n\u4E00\u526F\u5B8C\u6574\u7684\u9EBB\u5C06\uFF0C\u8FDE\u82B1\u724C\u6709\u51E0\u5F20\uFF1F",
            answer: 144,
            unit: "tiles\n\u5F20"
          },
          {
            q: "How many days are there from Christmas Day to Chinese New Year on 6 February 2027?\n\u5723\u8BDE\u8282\u5230 2027 \u5E74 2 \u6708 6 \u65E5\u521D\u4E00\uFF0C\u8FD8\u6709\u51E0\u5929\uFF1F",
            answer: 43,
            unit: "days\n\u5929"
          },
          {
            q: "How many Olympic medals did Lee Chong Wei win?\n\u674E\u5B97\u4F1F\u4E00\u5171\u62FF\u4E86\u51E0\u9762\u5965\u8FD0\u5956\u724C\uFF1F",
            answer: 3,
            unit: "medals\n\u9762"
          },
          {
            q: "How many world squash titles did Nicol David win?\n\u59AE\u67EF\u5927\u536B\u62FF\u4E86\u51E0\u6B21\u58C1\u7403\u4E16\u754C\u51A0\u519B\uFF1F",
            answer: 8,
            unit: "titles\n\u6B21"
          },
          {
            q: "How many days does Chinese New Year last, up to Chap Goh Meh?\n\u519C\u5386\u65B0\u5E74\u5230\u5143\u5BB5\u4E00\u5171\u51E0\u5929\uFF1F",
            answer: 15,
            unit: "days\n\u5929"
          },
          {
            q: "How many gifts are given in total in The Twelve Days of Christmas?\n\u300A\u5723\u8BDE\u5341\u4E8C\u5929\u300B\u6B4C\u91CC\uFF0C\u4E00\u5171\u9001\u4E86\u51E0\u4EFD\u793C\u7269\uFF1F",
            answer: 364,
            unit: "gifts\n\u4EFD"
          },
          {
            q: "How many RM2 ang pows can you fill with RM500?\nRM500 \u53EF\u4EE5\u5305\u51E0\u4E2A RM2 \u7684\u7EA2\u5305\uFF1F",
            answer: 250,
            unit: "ang pows\n\u4E2A"
          },
          {
            q: "How many hours are there in December?\n\u5341\u4E8C\u6708\u4E00\u5171\u6709\u51E0\u4E2A\u5C0F\u65F6\uFF1F",
            answer: 744,
            unit: "hours\n\u5C0F\u65F6"
          }
        ],
        taglineZh: "\u731C\u5F97\u6700\u63A5\u8FD1\u7684\u8D62",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u95EE\u9898",
          "\u8F93\u5165\u4F60\u731C\u7684\u6570\u5B57",
          "\u6700\u63A5\u8FD1\u7684\u8D62\uFF0C\u5168\u4E2D\u6709\u52A0\u5206"
        ],
        minutes: 4,
        ready: true,
        cat: "quiz"
      },
      {
        id: "name-the-year",
        name: "Santa's Old Calendar",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u7684\u65E7\u65E5\u5386",
        type: "number",
        icon: "\u{1F4DC}",
        tagline: "Were you even born yet?",
        rules: [
          "Read the event on the TV",
          "Type the year you think it happened",
          "Closest wins, exact scores a bonus"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "seated",
          "local"
        ],
        options: {
          rounds: 5,
          seconds: 20
        },
        content: [
          {
            q: "What year did Malaya become independent?\n\u9A6C\u6765\u4E9A\u5728\u54EA\u4E00\u5E74\u72EC\u7ACB\uFF1F",
            answer: 1957
          },
          {
            q: "What year was Malaysia formed?\n\u9A6C\u6765\u897F\u4E9A\u5728\u54EA\u4E00\u5E74\u6210\u7ACB\uFF1F",
            answer: 1963
          },
          {
            q: "What year did the Penang Bridge open?\n\u69DF\u57CE\u5927\u6865\u5728\u54EA\u4E00\u5E74\u5F00\u901A\uFF1F",
            answer: 1985
          },
          {
            q: "What year was the first Proton Saga launched?\n\u7B2C\u4E00\u8F86 Proton Saga \u5728\u54EA\u4E00\u5E74\u63A8\u51FA\uFF1F",
            answer: 1985
          },
          {
            q: "What year did KLIA open?\n\u5409\u9686\u5761\u56FD\u9645\u673A\u573A\u5728\u54EA\u4E00\u5E74\u542F\u7528\uFF1F",
            answer: 1998
          },
          {
            q: "What year did Malaysia host the Commonwealth Games?\n\u5927\u9A6C\u5728\u54EA\u4E00\u5E74\u4E3B\u529E\u5171\u548C\u8054\u90A6\u8FD0\u52A8\u4F1A\uFF1F",
            answer: 1998
          },
          {
            q: "What year did Lee Chong Wei win his first Olympic medal?\n\u674E\u5B97\u4F1F\u5728\u54EA\u4E00\u5E74\u62FF\u5230\u7B2C\u4E00\u9762\u5965\u8FD0\u5956\u724C\uFF1F",
            answer: 2008
          },
          {
            q: "What year did Michelle Yeoh win her Oscar?\n\u6768\u7D2B\u743C\u5728\u54EA\u4E00\u5E74\u62FF\u5230\u5965\u65AF\u5361\uFF1F",
            answer: 2023
          },
          {
            q: "What year did the first MCO start?\n\u7B2C\u4E00\u6B21\u884C\u7BA1\u4EE4\u5728\u54EA\u4E00\u5E74\u5F00\u59CB\uFF1F",
            answer: 2020
          },
          {
            q: "What year did the first Malaysian go to space?\n\u7B2C\u4E00\u4F4D\u5927\u9A6C\u4EBA\u5728\u54EA\u4E00\u5E74\u4E0A\u592A\u7A7A\uFF1F",
            answer: 2007
          },
          {
            q: "What year did Home Alone come out?\n\u300A\u5C0F\u9B3C\u5F53\u5BB6\u300B\u5728\u54EA\u4E00\u5E74\u4E0A\u6620\uFF1F",
            answer: 1990
          },
          {
            q: "What year was Last Christmas by Wham! released?\nWham! \u7684 Last Christmas \u5728\u54EA\u4E00\u5E74\u63A8\u51FA\uFF1F",
            answer: 1984
          }
        ],
        taglineZh: "\u90A3\u65F6\u5019\u4F60\u51FA\u751F\u4E86\u5417\uFF1F",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u4E8B\u4EF6",
          "\u8F93\u5165\u4F60\u89C9\u5F97\u662F\u54EA\u4E00\u5E74",
          "\u6700\u63A5\u8FD1\u7684\u8D62\uFF0C\u5168\u4E2D\u6709\u52A0\u5206"
        ],
        minutes: 3,
        ready: true,
        cat: "quiz"
      },
      {
        id: "count-the-ang-pows",
        name: "Count for Santa",
        nameZh: "\u5E2E\u5723\u8BDE\u8001\u4EBA\u6570\u4E00\u6570",
        type: "number",
        icon: "\u{1F440}",
        tagline: "Count fast before the reindeer eat them",
        rules: [
          "A crowded picture appears on the TV",
          "Count the thing it asks for",
          "Type the number; closest wins"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "easy",
          "seated",
          "animals"
        ],
        options: {
          rounds: 4,
          seconds: 12
        },
        content: [
          {
            q: "How many ang pows? \u6709\u51E0\u4E2A\u7EA2\u5305\uFF1F\n\u{1F9E8}\u{1F9E7}\u{1F384}\u{1F962}\u{1F9E7}\u{1F35A}\u{1F35C}\u{1F41F}\u{1F336}\uFE0F\u{1F384}\u{1F380}\u{1F35A}\n\u{1F9E7}\u{1F384}\u{1F962}\u{1F384}\u{1F35C}\u{1F962}\u{1F380}\u{1F35C}\u{1F9E7}\u{1F380}\u{1F35C}\u{1F41F}\n\u{1F9E8}\u{1F35C}\u{1F35A}\u{1F336}\uFE0F\u{1F9E7}\u{1F9E7}\u{1F9E7}\u{1F9E8}\u{1F380}\u{1F35A}\u{1F41F}\u{1F41F}\n\u{1F962}\u{1F9E7}\u{1F9E7}\u{1F384}\u{1F962}\u{1F384}\u{1F962}\u{1F35A}\u{1F380}\u{1F35A}\u{1F9E8}\u{1F41F}",
            answer: 9,
            unit: "ang pows\n\u4E2A"
          },
          {
            q: "How many lanterns? \u6709\u51E0\u4E2A\u706F\u7B3C\uFF1F\n\u{1F9E8}\u{1F9E8}\u{1F9E8}\u{1F41F}\u{1F35A}\u{1F336}\uFE0F\u{1F384}\u{1F3EE}\u{1F35C}\u{1F3EE}\u{1F41F}\u{1F384}\n\u{1F3EE}\u{1F41F}\u{1F41F}\u{1F35A}\u{1F41F}\u{1F35A}\u{1F35A}\u{1F962}\u{1F3EE}\u{1F3EE}\u{1F962}\u{1F384}\n\u{1F3EE}\u{1F35A}\u{1F3EE}\u{1F384}\u{1F9E8}\u{1F3EE}\u{1F35A}\u{1F3EE}\u{1F35A}\u{1F9E8}\u{1F336}\uFE0F\u{1F384}\n\u{1F41F}\u{1F962}\u{1F41F}\u{1F35A}\u{1F3EE}\u{1F962}\u{1F336}\uFE0F\u{1F41F}\u{1F3EE}\u{1F9E8}\u{1F35C}\u{1F9E8}",
            answer: 11,
            unit: "lanterns\n\u4E2A"
          },
          {
            q: "How many Santas? \u6709\u51E0\u4E2A\u5723\u8BDE\u8001\u4EBA\uFF1F\n\u{1F336}\uFE0F\u{1F380}\u{1F9E8}\u{1F9E8}\u{1F385}\u{1F385}\u{1F35A}\u{1F41F}\u{1F41F}\u{1F385}\u{1F385}\u{1F384}\n\u{1F962}\u{1F384}\u{1F9E8}\u{1F41F}\u{1F384}\u{1F35A}\u{1F35C}\u{1F962}\u{1F35C}\u{1F35A}\u{1F385}\u{1F380}\n\u{1F9E8}\u{1F384}\u{1F9E8}\u{1F35A}\u{1F336}\uFE0F\u{1F35C}\u{1F41F}\u{1F962}\u{1F35A}\u{1F380}\u{1F380}\u{1F336}\uFE0F\n\u{1F35C}\u{1F962}\u{1F9E8}\u{1F41F}\u{1F35C}\u{1F380}\u{1F336}\uFE0F\u{1F35A}\u{1F35C}\u{1F385}\u{1F35A}\u{1F385}",
            answer: 7,
            unit: "Santas\n\u4E2A"
          },
          {
            q: "How many dumplings? \u6709\u51E0\u4E2A\u6C34\u997A\uFF1F\n\u{1F9E8}\u{1F380}\u{1F336}\uFE0F\u{1F336}\uFE0F\u{1F35A}\u{1F95F}\u{1F336}\uFE0F\u{1F384}\u{1F95F}\u{1F95F}\u{1F336}\uFE0F\u{1F35A}\n\u{1F380}\u{1F380}\u{1F962}\u{1F962}\u{1F336}\uFE0F\u{1F380}\u{1F9E8}\u{1F95F}\u{1F336}\uFE0F\u{1F962}\u{1F336}\uFE0F\u{1F380}\n\u{1F95F}\u{1F962}\u{1F380}\u{1F962}\u{1F41F}\u{1F95F}\u{1F380}\u{1F95F}\u{1F35A}\u{1F384}\u{1F380}\u{1F41F}\n\u{1F95F}\u{1F95F}\u{1F95F}\u{1F95F}\u{1F35C}\u{1F380}\u{1F95F}\u{1F41F}\u{1F384}\u{1F95F}\u{1F380}\u{1F35A}",
            answer: 13,
            unit: "dumplings\n\u7C92"
          },
          {
            q: "How many oranges? \u6709\u51E0\u4E2A\u67D1\uFF1F\n\u{1F34A}\u{1F34A}\u{1F380}\u{1F380}\u{1F34A}\u{1F380}\u{1F35C}\u{1F384}\u{1F35A}\u{1F9E8}\u{1F35C}\u{1F384}\n\u{1F35A}\u{1F34A}\u{1F35A}\u{1F35C}\u{1F9E8}\u{1F34A}\u{1F34A}\u{1F962}\u{1F35A}\u{1F384}\u{1F41F}\u{1F34A}\n\u{1F34A}\u{1F41F}\u{1F35C}\u{1F9E8}\u{1F384}\u{1F35A}\u{1F384}\u{1F384}\u{1F35A}\u{1F9E8}\u{1F35C}\u{1F380}\n\u{1F384}\u{1F35A}\u{1F962}\u{1F336}\uFE0F\u{1F34A}\u{1F35C}\u{1F34A}\u{1F41F}\u{1F9E8}\u{1F34A}\u{1F380}\u{1F34A}",
            answer: 12,
            unit: "oranges\n\u7C92"
          },
          {
            q: "How many lions? \u6709\u51E0\u4E2A\u72EE\u5B50\uFF1F\n\u{1F9E8}\u{1F336}\uFE0F\u{1F336}\uFE0F\u{1F962}\u{1F981}\u{1F380}\u{1F981}\u{1F981}\u{1F336}\uFE0F\u{1F336}\uFE0F\u{1F962}\u{1F35C}\n\u{1F962}\u{1F981}\u{1F981}\u{1F981}\u{1F35A}\u{1F380}\u{1F41F}\u{1F962}\u{1F336}\uFE0F\u{1F384}\u{1F35A}\u{1F35A}\n\u{1F41F}\u{1F9E8}\u{1F981}\u{1F35A}\u{1F35C}\u{1F9E8}\u{1F9E8}\u{1F35A}\u{1F35A}\u{1F35C}\u{1F35A}\u{1F35A}\n\u{1F35C}\u{1F962}\u{1F35A}\u{1F35C}\u{1F380}\u{1F336}\uFE0F\u{1F41F}\u{1F35A}\u{1F9E8}\u{1F981}\u{1F962}\u{1F35A}",
            answer: 8,
            unit: "lions\n\u53EA"
          },
          {
            q: "How many presents? \u6709\u51E0\u4E2A\u793C\u7269\uFF1F\n\u{1F962}\u{1F381}\u{1F380}\u{1F384}\u{1F380}\u{1F41F}\u{1F9E8}\u{1F9E8}\u{1F384}\u{1F41F}\u{1F35C}\u{1F381}\n\u{1F381}\u{1F380}\u{1F381}\u{1F35C}\u{1F9E8}\u{1F384}\u{1F381}\u{1F381}\u{1F381}\u{1F962}\u{1F336}\uFE0F\u{1F384}\n\u{1F381}\u{1F9E8}\u{1F381}\u{1F962}\u{1F35C}\u{1F336}\uFE0F\u{1F381}\u{1F962}\u{1F9E8}\u{1F381}\u{1F336}\uFE0F\u{1F35A}\n\u{1F35C}\u{1F380}\u{1F336}\uFE0F\u{1F381}\u{1F381}\u{1F35C}\u{1F9E8}\u{1F9E8}\u{1F962}\u{1F381}\u{1F41F}\u{1F41F}",
            answer: 14,
            unit: "presents\n\u4EFD"
          },
          {
            q: "How many satay sticks? \u6709\u51E0\u4E2A\u6C99\u7239\uFF1F\n\u{1F380}\u{1F362}\u{1F362}\u{1F384}\u{1F336}\uFE0F\u{1F336}\uFE0F\u{1F35A}\u{1F384}\u{1F35A}\u{1F962}\u{1F962}\u{1F35A}\n\u{1F380}\u{1F962}\u{1F35A}\u{1F962}\u{1F380}\u{1F362}\u{1F9E8}\u{1F362}\u{1F41F}\u{1F336}\uFE0F\u{1F35A}\u{1F384}\n\u{1F41F}\u{1F384}\u{1F336}\uFE0F\u{1F35A}\u{1F336}\uFE0F\u{1F362}\u{1F41F}\u{1F962}\u{1F384}\u{1F962}\u{1F35C}\u{1F362}\n\u{1F362}\u{1F362}\u{1F35C}\u{1F962}\u{1F962}\u{1F35A}\u{1F362}\u{1F362}\u{1F380}\u{1F384}\u{1F35C}\u{1F9E8}",
            answer: 10,
            unit: "satay sticks\n\u652F"
          }
        ],
        taglineZh: "\u6570\u5FEB\u70B9\uFF0C\u9A6F\u9E7F\u5FEB\u5403\u5149\u4E86",
        rulesZh: [
          "\u7535\u89C6\u4E0A\u51FA\u73B0\u5F88\u4E71\u7684\u753B\u9762",
          "\u6570\u9898\u76EE\u8981\u4F60\u627E\u7684\u4E1C\u897F",
          "\u8F93\u5165\u6570\u5B57\uFF0C\u6700\u63A5\u8FD1\u7684\u8D62"
        ],
        minutes: 2,
        ready: true,
        cat: "quiz"
      },
      {
        id: "dont-bust-the-budget",
        name: "Don't Bust the Christmas Budget",
        nameZh: "\u5723\u8BDE\u9884\u7B97\u4E0D\u8981\u7206",
        type: "number",
        icon: "\u{1F4B8}",
        tagline: "Get close, but never go over",
        rules: [
          "Work out or guess the number",
          "Go over and you are pokai",
          "Closest without going over wins"
        ],
        minPlayers: 2,
        tags: [
          "competitive",
          "seated",
          "money"
        ],
        options: {
          rounds: 5,
          seconds: 20,
          noOver: true
        },
        content: [
          {
            q: "What is RM18 x 6 friends?\n\u6BCF\u4EBA RM18,6 \u4E2A\u670B\u53CB\u4E00\u5171\u591A\u5C11\uFF1F",
            answer: 108,
            unit: "ringgit\n\u4EE4\u5409"
          },
          {
            q: "38 people pay RM15 each. How much is that?\n38 \u4E2A\u4EBA\uFF0C\u6BCF\u4EBA\u4ED8 RM15\u3002\u4E00\u5171\u591A\u5C11\uFF1F",
            answer: 570,
            unit: "ringgit\n\u4EE4\u5409"
          },
          {
            q: "12 tables of 10 people. How many pairs of chopsticks?\n12 \u684C\uFF0C\u6BCF\u684C 10 \u4EBA\u3002\u8981\u51E0\u53CC\u7B77\u5B50\uFF1F",
            answer: 120,
            unit: "pairs\n\u53CC"
          },
          {
            q: "RM1,000 minus a RM388 gift. How much is left?\nRM1,000 \u51CF\u6389 RM388 \u7684\u793C\u7269\u3002\u5269\u591A\u5C11\uFF1F",
            answer: 612,
            unit: "ringgit\n\u4EE4\u5409"
          },
          {
            q: "23 ang pows of RM8 each. How much?\n23 \u4E2A\u7EA2\u5305\uFF0C\u6BCF\u4E2A RM8\u3002\u4E00\u5171\u591A\u5C11\uFF1F",
            answer: 184,
            unit: "ringgit\n\u4EE4\u5409"
          },
          {
            q: "How many sticks of satay are in 17 plates of 10?\n17 \u76D8\u6C99\u7239\uFF0C\u6BCF\u76D8 10 \u652F\u3002\u4E00\u5171\u51E0\u652F\uFF1F",
            answer: 170,
            unit: "sticks\n\u652F"
          },
          {
            q: "How many minutes is a 3 and a half hour jam?\n\u585E\u8F66\u4E09\u4E2A\u534A\u5C0F\u65F6\u662F\u51E0\u5206\u949F\uFF1F",
            answer: 210,
            unit: "minutes\n\u5206\u949F"
          },
          {
            q: "45 teh tarik at RM2 each. How much?\n45 \u676F\u62C9\u8336\uFF0C\u6BCF\u676F RM2\u3002\u4E00\u5171\u591A\u5C11\uFF1F",
            answer: 90,
            unit: "ringgit\n\u4EE4\u5409"
          },
          {
            q: "How many roti canai for 28 people, 3 each?\n28 \u4E2A\u4EBA\uFF0C\u6BCF\u4EBA 3 \u7247\u714E\u997C\u3002\u4E00\u5171\u51E0\u7247\uFF1F",
            answer: 84,
            unit: "roti\n\u7247"
          },
          {
            q: "How many hours are there in a week?\n\u4E00\u4E2A\u661F\u671F\u6709\u51E0\u4E2A\u5C0F\u65F6\uFF1F",
            answer: 168,
            unit: "hours\n\u5C0F\u65F6"
          }
        ],
        taglineZh: "\u8D8A\u63A5\u8FD1\u8D8A\u597D\uFF0C\u4F46\u4E0D\u80FD\u8D85\u8FC7",
        rulesZh: [
          "\u7B97\u4E00\u7B97\u6216\u731C\u4E00\u731C",
          "\u8D85\u8FC7\u5C31\u7834\u4EA7",
          "\u6700\u63A5\u8FD1\u53C8\u6CA1\u8D85\u8FC7\u7684\u8D62"
        ],
        minutes: 3,
        ready: true,
        cat: "quiz"
      },
      {
        id: "pantang",
        name: "Pantang! Santa Didn't Know",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u72AF\u7981\u5FCC",
        type: "bluff",
        icon: "\u{1F6AB}",
        tagline: "Grandma has rules, even for Santa",
        rules: [
          "Finish Grandma's warning with a lie",
          "Find the real old saying",
          "Score for the truth and for fooling people"
        ],
        minPlayers: 3,
        tags: [
          "easy",
          "seated",
          "family",
          "local"
        ],
        options: {
          rounds: 3,
          seconds: 45
        },
        content: [
          {
            q: "If you point at the moon, ____ (old saying)\n\u8001\u4EBA\u8A00\uFF1A\u5982\u679C\u7528\u624B\u6307\u6708\u4EAE\uFF0C\u4F60\u4F1A ____",
            truth: "\u88AB\u5272\u8033\u6735",
            truthAlt: "your ear will get cut"
          },
          {
            q: "If you leave rice in your bowl, your future husband or wife will ____ (old saying)\n\u8001\u4EBA\u8A00\uFF1A\u5982\u679C\u996D\u6CA1\u5403\u5E72\u51C0\uFF0C\u4F60\u4EE5\u540E\u7684\u53E6\u4E00\u534A\u4F1A ____",
            truth: "have a face full of pimples",
            truthAlt: "\u6EE1\u8138\u8C46\u82B1"
          },
          {
            q: "If you sweep the floor on the first day of CNY, you will ____ (old saying)\n\u8001\u4EBA\u8A00\uFF1A\u5982\u679C\u5E74\u521D\u4E00\u626B\u5730\uFF0C\u4F60\u4F1A ____",
            truth: "\u628A\u8FD0\u6C14\u626B\u8D70",
            truthAlt: "sweep away your luck"
          },
          {
            q: "If you whistle at night, you will ____ (old saying)\n\u8001\u4EBA\u8A00\uFF1A\u5982\u679C\u665A\u4E0A\u5439\u53E3\u54E8\uFF0C\u4F60\u4F1A ____",
            truth: "call ghosts",
            truthAlt: "\u5F15\u6765\u9B3C"
          },
          {
            q: "Never give a clock as a gift, because it sounds like ____\n\u4E0D\u80FD\u9001\u65F6\u949F\uFF0C\u56E0\u4E3A\u542C\u8D77\u6765\u50CF ____",
            truth: "\u9001\u7EC8",
            truthAlt: "attending a funeral"
          },
          {
            q: "Never share a pear with your partner, because it sounds like ____\n\u4E0D\u80FD\u8DDF\u53E6\u4E00\u534A\u5206\u68A8\uFF0C\u56E0\u4E3A\u542C\u8D77\u6765\u50CF ____",
            truth: "separating",
            truthAlt: "\u5206\u79BB"
          },
          {
            q: "If you shake your leg, you will ____ (old saying)\n\u8001\u4EBA\u8A00\uFF1A\u5982\u679C\u6296\u811A\uFF0C\u4F60\u4F1A ____",
            truth: "\u628A\u8D22\u6296\u8D70",
            truthAlt: "shake away your wealth"
          },
          {
            q: "Never stand chopsticks upright in rice, because it looks like ____\n\u7B77\u5B50\u4E0D\u80FD\u76F4\u76F4\u63D2\u5728\u996D\u4E0A\uFF0C\u56E0\u4E3A\u770B\u8D77\u6765\u50CF ____",
            truth: "incense for the dead",
            truthAlt: "\u62DC\u6B7B\u4EBA\u7684\u9999"
          },
          {
            q: "Never give shoes to your partner, because they will ____ (old saying)\n\u8001\u4EBA\u8A00\uFF1A\u4E0D\u80FD\u9001\u978B\u7ED9\u53E6\u4E00\u534A\uFF0C\u56E0\u4E3A\u5BF9\u65B9\u4F1A ____",
            truth: "\u8D70\u6389",
            truthAlt: "walk away from you"
          },
          {
            q: "If you open an umbrella indoors, you will ____ (old saying)\n\u8001\u4EBA\u8A00\uFF1A\u5982\u679C\u5728\u5C4B\u91CC\u5F00\u96E8\u4F1E\uFF0C\u4F60\u4F1A ____",
            truth: "attract ghosts",
            truthAlt: "\u5F15\u6765\u9B3C"
          }
        ],
        taglineZh: "\u963F\u5B37\u7684\u89C4\u77E9\uFF0C\u5723\u8BDE\u8001\u4EBA\u4E5F\u8981\u5B88",
        rulesZh: [
          "\u7F16\u4E00\u4E2A\u963F\u5B37\u4F1A\u8BF4\u7684\u540E\u679C",
          "\u627E\u51FA\u771F\u6B63\u7684\u8001\u4EBA\u8A00",
          "\u627E\u5230\u771F\u7684\u3001\u9A97\u5230\u4EBA\u90FD\u5F97\u5206"
        ],
        minutes: 5,
        ready: true,
        cat: "bluff"
      },
      {
        id: "christmas-doodle",
        name: "Christmas Doodle",
        nameZh: "\u5723\u8BDE\u6D82\u9E26",
        type: "draw",
        icon: "\u{1F384}",
        tagline: "Christmas things, terrible drawings",
        rules: [
          "The artist gets a secret word",
          "Everyone else types guesses",
          "Fast guessers and the artist both score"
        ],
        minPlayers: 3,
        tags: [
          "easy",
          "seated"
        ],
        options: {
          rounds: 4,
          seconds: 60
        },
        content: [
          "snowman\n\u96EA\u4EBA",
          "reindeer\n\u9A6F\u9E7F",
          "sleigh\n\u96EA\u6A47",
          "chimney\n\u70DF\u56F1",
          "stocking\n\u5723\u8BDE\u889C",
          "candy cane\n\u62D0\u6756\u7CD6",
          "gingerbread man\n\u59DC\u997C\u4EBA",
          "present\n\u793C\u7269",
          "star\n\u661F\u661F",
          "angel\n\u5929\u4F7F",
          "penguin\n\u4F01\u9E45",
          "turkey\n\u706B\u9E21",
          "bell\n\u94C3\u94DB",
          "candle\n\u8721\u70DB",
          "snow globe\n\u96EA\u82B1\u7403",
          "log cake\n\u5723\u8BDE\u6811\u5934\u86CB\u7CD5",
          "mistletoe\n\u69F2\u5BC4\u751F",
          "elf\n\u7CBE\u7075"
        ],
        taglineZh: "\u5723\u8BDE\u7684\u4E1C\u897F\uFF0C\u53EF\u6015\u7684\u753B\u529F",
        rulesZh: [
          "\u753B\u753B\u7684\u4EBA\u4F1A\u62FF\u5230\u79D8\u5BC6\u8BCD",
          "\u5176\u4ED6\u4EBA\u8F93\u5165\u7B54\u6848",
          "\u731C\u5F97\u5FEB\u7684\u4EBA\u548C\u753B\u7684\u4EBA\u90FD\u5F97\u5206"
        ],
        minutes: 5,
        ready: true,
        cat: "draw"
      },
      {
        id: "doodle-a-place",
        name: "Where Santa Parked",
        nameZh: "\u96EA\u6A47\u505C\u5728\u54EA\u91CC",
        type: "draw",
        icon: "\u{1F3DD}\uFE0F",
        tagline: "Draw where Santa left his sleigh",
        rules: [
          "The artist gets a place in Malaysia",
          "No letters or numbers allowed",
          "Everyone else types the place"
        ],
        minPlayers: 3,
        tags: [
          "easy",
          "seated",
          "local"
        ],
        options: {
          rounds: 4,
          seconds: 70
        },
        content: [
          {
            word: "Batu Caves\n\u9ED1\u98CE\u6D1E",
            answers: [
              "batu caves",
              "\u9ED1\u98CE\u6D1E"
            ]
          },
          {
            word: "Penang Bridge\n\u69DF\u57CE\u5927\u6865",
            answers: [
              "penang bridge",
              "penang",
              "\u69DF\u57CE\u5927\u6865"
            ]
          },
          {
            word: "Genting\n\u4E91\u9876",
            answers: [
              "genting",
              "genting highlands",
              "\u4E91\u9876"
            ]
          },
          {
            word: "Cameron Highlands\n\u91D1\u9A6C\u4ED1",
            answers: [
              "cameron highlands",
              "cameron",
              "\u91D1\u9A6C\u4ED1"
            ]
          },
          {
            word: "Pasar malam\n\u591C\u5E02",
            answers: [
              "pasar malam",
              "night market",
              "\u591C\u5E02"
            ]
          },
          {
            word: "Kopitiam\n\u8336\u5BA4",
            answers: [
              "kopitiam",
              "coffee shop",
              "\u8336\u5BA4",
              "\u5496\u5561\u5E97"
            ]
          },
          {
            word: "Mamak stall\n\u561B\u561B\u6863",
            answers: [
              "mamak",
              "mamak stall",
              "\u561B\u561B\u6863"
            ]
          },
          {
            word: "Shopping mall at Christmas\n\u5723\u8BDE\u8282\u7684\u5546\u573A",
            answers: [
              "shopping mall",
              "mall",
              "\u5546\u573A",
              "shopping mall at christmas",
              "\u5723\u8BDE\u8282\u7684\u5546\u573A"
            ]
          },
          {
            word: "Highway toll\n\u9AD8\u901F\u516C\u8DEF\u6536\u8D39\u7AD9",
            answers: [
              "toll",
              "highway toll",
              "tol",
              "\u6536\u8D39\u7AD9",
              "\u9AD8\u901F\u516C\u8DEF\u6536\u8D39\u7AD9"
            ]
          },
          {
            word: "Durian stall\n\u69B4\u83B2\u6863",
            answers: [
              "durian stall",
              "durian shop",
              "\u69B4\u83B2\u6863"
            ]
          }
        ],
        taglineZh: "\u753B\u51FA\u5723\u8BDE\u8001\u4EBA\u628A\u96EA\u6A47\u505C\u5728\u54EA\u91CC",
        rulesZh: [
          "\u753B\u753B\u7684\u4EBA\u4F1A\u62FF\u5230\u4E00\u4E2A\u5927\u9A6C\u5730\u65B9",
          "\u4E0D\u80FD\u5199\u5B57\u6BCD\u6216\u6570\u5B57",
          "\u5176\u4ED6\u4EBA\u8F93\u5165\u5730\u540D"
        ],
        minutes: 6,
        ready: true,
        cat: "draw"
      },
      {
        id: "doodle-habits",
        name: "Santa Learns Our Habits",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u5B66\u574F\u4E86",
        type: "draw",
        icon: "\u{1F461}",
        tagline: "Draw what we all do and never admit",
        rules: [
          "The artist gets a very Malaysian habit",
          "No letters or numbers allowed",
          "Everyone else types what it is"
        ],
        minPlayers: 3,
        tags: [
          "crazy",
          "funny",
          "seated",
          "local"
        ],
        options: {
          rounds: 4,
          seconds: 75
        },
        content: [
          {
            word: "Fighting to pay the bill\n\u62A2\u7740\u4ED8\u94B1",
            answers: [
              "fighting to pay the bill",
              "pay the bill",
              "fight to pay",
              "\u62A2\u7740\u4ED8\u94B1"
            ]
          },
          {
            word: "Booking a table with tissue\n\u7528\u7EB8\u5DFE\u9738\u4F4D",
            answers: [
              "booking a table with tissue",
              "tissue",
              "chope",
              "chop table",
              "\u7528\u7EB8\u5DFE\u9738\u4F4D"
            ]
          },
          {
            word: "Taking a photo before eating\n\u5403\u996D\u524D\u5148\u62CD\u7167",
            answers: [
              "taking a photo before eating",
              "photo before eating",
              "food photo",
              "\u5403\u996D\u524D\u5148\u62CD\u7167"
            ]
          },
          {
            word: "Double parking\n\u53CC\u91CD\u505C\u8F66",
            answers: [
              "double parking",
              "double park",
              "\u53CC\u91CD\u505C\u8F66"
            ]
          },
          {
            word: "Taking off shoes at the door\n\u8FDB\u95E8\u5148\u8131\u978B",
            answers: [
              "taking off shoes",
              "take off shoes",
              "shoes at the door",
              "taking off shoes at the door",
              "\u8FDB\u95E8\u5148\u8131\u978B"
            ]
          },
          {
            word: "Drying laundry before the rain\n\u4E0B\u96E8\u524D\u8D76\u5FEB\u6536\u8863\u670D",
            answers: [
              "laundry",
              "drying laundry",
              "rain laundry",
              "drying laundry before the rain",
              "\u4E0B\u96E8\u524D\u8D76\u5FEB\u6536\u8863\u670D"
            ]
          },
          {
            word: "Eating durian by the road\n\u5728\u8DEF\u8FB9\u5403\u69B4\u83B2",
            answers: [
              "eating durian",
              "durian",
              "eating durian by the road",
              "\u5728\u8DEF\u8FB9\u5403\u69B4\u83B2"
            ]
          },
          {
            word: "Keeping plastic bags in a plastic bag\n\u5851\u6599\u888B\u91CC\u9762\u88C5\u5851\u6599\u888B",
            answers: [
              "plastic bags",
              "plastic bag",
              "keeping plastic bags",
              "keeping plastic bags in a plastic bag",
              "\u5851\u6599\u888B\u91CC\u9762\u88C5\u5851\u6599\u888B"
            ]
          }
        ],
        taglineZh: "\u753B\u51FA\u6211\u4EEC\u90FD\u4F1A\u505A\u3001\u4F46\u4E0D\u627F\u8BA4\u7684\u4E8B",
        rulesZh: [
          "\u753B\u753B\u7684\u4EBA\u4F1A\u62FF\u5230\u4E00\u4E2A\u5927\u9A6C\u4E60\u60EF",
          "\u4E0D\u80FD\u5199\u5B57\u6BCD\u6216\u6570\u5B57",
          "\u5176\u4ED6\u4EBA\u731C\u662F\u4EC0\u4E48\u4E60\u60EF"
        ],
        minutes: 6,
        ready: true,
        cat: "draw"
      },
      {
        id: "lets-open-a-restaurant",
        name: "Santa Opens a Kopitiam",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u5F00\u8336\u5BA4",
        type: "vote",
        icon: "\u{1F373}",
        tagline: "He is hiring, and you know who is lazy",
        rules: [
          "Read the job on the TV",
          "Vote for the player who should get it",
          "Score by matching the crowd"
        ],
        minPlayers: 4,
        tags: [
          "funny",
          "seated",
          "food",
          "local"
        ],
        options: {
          rounds: 6,
          seconds: 15,
          of: "players",
          win: "majority"
        },
        content: [
          {
            q: "Who should be the boss and do nothing?\n\u8C01\u5E94\u8BE5\u5F53\u8001\u677F\uFF0C\u4EC0\u4E48\u90FD\u4E0D\u7528\u505A\uFF1F"
          },
          {
            q: "Who should stand at the wok all night?\n\u8C01\u5E94\u8BE5\u6574\u665A\u7AD9\u5728\u9505\u524D\uFF1F"
          },
          {
            q: "Who should collect the money and never lose a sen?\n\u8C01\u5E94\u8BE5\u6536\u94B1\uFF0C\u4E00\u4ED9\u90FD\u4E0D\u4F1A\u5C11\uFF1F"
          },
          {
            q: "Who should shout the orders?\n\u8C01\u5E94\u8BE5\u8D1F\u8D23\u558A\u5355\uFF1F"
          },
          {
            q: "Who should handle the angry customers?\n\u8C01\u5E94\u8BE5\u5E94\u4ED8\u751F\u6C14\u7684\u987E\u5BA2\uFF1F"
          },
          {
            q: "Who should do the TikTok videos?\n\u8C01\u5E94\u8BE5\u62CD TikTok?"
          },
          {
            q: "Who should taste everything, as quality control?\n\u8C01\u5E94\u8BE5\u8BD5\u5403\u5168\u90E8\u4E1C\u897F\uFF0C\u8BF4\u662F\u68C0\u67E5\u54C1\u8D28\uFF1F"
          },
          {
            q: "Who should wear the mascot costume in the heat?\n\u8C01\u5E94\u8BE5\u5728\u5927\u70ED\u5929\u7A7F\u5409\u7965\u7269\u670D\u88C5\uFF1F"
          },
          {
            q: "Who should choose the lucky opening date?\n\u8C01\u5E94\u8BE5\u9009\u5F00\u5F20\u7684\u597D\u65E5\u5B50\uFF1F"
          },
          {
            q: "Who should wash the dishes after losing a bet?\n\u8C01\u6253\u8D4C\u8F93\u4E86\u5E94\u8BE5\u6D17\u7897\uFF1F"
          },
          {
            q: "Who should decorate the shop for Christmas?\n\u8C01\u5E94\u8BE5\u8D1F\u8D23\u5723\u8BDE\u5E03\u7F6E\uFF1F"
          },
          {
            q: "Who should bargain at the wet market at 5 AM?\n\u8C01\u5E94\u8BE5\u65E9\u4E0A\u4E94\u70B9\u53BB\u5DF4\u5239\u8BB2\u4EF7\uFF1F"
          }
        ],
        taglineZh: "\u4ED6\u5728\u8BF7\u4EBA\uFF0C\u800C\u4F60\u77E5\u9053\u8C01\u6700\u61D2",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u804C\u4F4D",
          "\u6295\u7ED9\u6700\u9002\u5408\u7684\u4EBA",
          "\u8DDF\u5927\u5BB6\u9009\u4E00\u6837\u5C31\u5F97\u5206"
        ],
        minutes: 3,
        ready: true,
        cat: "together"
      },
      {
        id: "nice-list",
        name: "The Nice List",
        nameZh: "\u4E56\u5B9D\u5B9D\u540D\u5355",
        type: "vote",
        icon: "\u{1F49B}",
        tagline: "Only good things tonight",
        rules: [
          "Read the kind question",
          "Vote for the player it fits best",
          "Score by matching the crowd"
        ],
        minPlayers: 4,
        tags: [
          "easy",
          "calm",
          "seated"
        ],
        options: {
          rounds: 5,
          seconds: 15,
          of: "players",
          win: "majority"
        },
        content: [
          {
            q: "Who always makes sure everyone has eaten?\n\u8C01\u603B\u662F\u786E\u4FDD\u5927\u5BB6\u90FD\u5403\u9971\uFF1F"
          },
          {
            q: "Who gives the best life advice at the mamak?\n\u8C01\u5728\u561B\u561B\u6863\u7ED9\u7684\u4EBA\u751F\u5EFA\u8BAE\u6700\u597D\uFF1F"
          },
          {
            q: "Who has the best laugh in the room?\n\u5168\u573A\u8C01\u7684\u7B11\u58F0\u6700\u597D\u542C\uFF1F"
          },
          {
            q: "Who would drive to fetch you at 3 AM?\n\u8C01\u4F1A\u5728\u534A\u591C\u4E09\u70B9\u5F00\u8F66\u6765\u8F7D\u4F60\uFF1F"
          },
          {
            q: "Who is the best cook here?\n\u8FD9\u91CC\u8C01\u6700\u4F1A\u716E\uFF1F"
          },
          {
            q: "Who remembers everyone's birthday?\n\u8C01\u8BB0\u5F97\u6BCF\u4E2A\u4EBA\u7684\u751F\u65E5\uFF1F"
          },
          {
            q: "Who makes any gathering more fun?\n\u8C01\u5728\u573A\u5C31\u4E00\u5B9A\u597D\u73A9\uFF1F"
          },
          {
            q: "Who works the hardest and never says so?\n\u8C01\u6700\u52AA\u529B\uFF0C\u5374\u4ECE\u6765\u4E0D\u8BF4\uFF1F"
          },
          {
            q: "Who is the best storyteller?\n\u8C01\u6700\u4F1A\u8BB2\u6545\u4E8B\uFF1F"
          },
          {
            q: "Who deserves a big bonus this year?\n\u4ECA\u5E74\u8C01\u6700\u5E94\u8BE5\u62FF\u5927\u82B1\u7EA2\uFF1F"
          }
        ],
        taglineZh: "\u4ECA\u665A\u53EA\u8BF4\u597D\u8BDD",
        rulesZh: [
          "\u770B\u4E00\u4E2A\u6E29\u6696\u7684\u95EE\u9898",
          "\u6295\u7ED9\u6700\u7B26\u5408\u7684\u4EBA",
          "\u8DDF\u5927\u5BB6\u9009\u4E00\u6837\u5C31\u5F97\u5206"
        ],
        minutes: 3,
        ready: true,
        cat: "together"
      },
      {
        id: "mind-meld",
        name: "Christmas Same Same",
        nameZh: "\u5723\u8BDE\u5FC3\u6709\u7075\u7280",
        type: "vote",
        icon: "\u{1F9E0}",
        tagline: "Think like everyone else",
        rules: [
          "See the choices on the TV",
          "Pick what you think most will pick",
          "Score by matching the crowd"
        ],
        minPlayers: 3,
        tags: [
          "easy",
          "calm",
          "seated"
        ],
        options: {
          rounds: 6,
          seconds: 12,
          of: "options",
          win: "majority"
        },
        content: [
          {
            q: "The best thing about Christmas here\n\u8FD9\u91CC\u8FC7\u5723\u8BDE\u6700\u68D2\u7684\u662F\u4EC0\u4E48\uFF1F",
            options: [
              "Holiday\n\u653E\u5047",
              "Food\n\u7F8E\u98DF",
              "Sales\n\u5927\u51CF\u4EF7",
              "Gifts\n\u793C\u7269"
            ]
          },
          {
            q: "What time will a 7 PM dinner really start?\n\u8BF4\u597D\u4E03\u70B9\u5403\u996D\uFF0C\u5176\u5B9E\u51E0\u70B9\u5F00\u59CB\uFF1F",
            options: [
              "7 PM",
              "7:30 PM",
              "8 PM",
              "9 PM"
            ]
          },
          {
            q: "The best supper after a party\n\u6D3E\u5BF9\u540E\u6700\u68D2\u7684\u5BB5\u591C",
            options: [
              "Maggi goreng\n\u7092\u5FEB\u719F\u9762",
              "Roti canai\n\u5370\u5EA6\u714E\u997C",
              "Lok lok\n\u788C\u788C",
              "Porridge\n\u7CA5"
            ]
          },
          {
            q: "Best food state\n\u54EA\u4E00\u5DDE\u6700\u597D\u5403\uFF1F",
            options: [
              "Penang\n\u69DF\u57CE",
              "Perak\n\u9739\u96F3",
              "Johor\n\u67D4\u4F5B",
              "Melaka\n\u9A6C\u516D\u7532"
            ]
          },
          {
            q: "The best excuse for being late\n\u8FDF\u5230\u6700\u597D\u7684\u501F\u53E3",
            options: [
              "Jam\n\u585E\u8F66",
              "Raining\n\u4E0B\u96E8",
              "No parking\n\u6CA1\u505C\u8F66\u4F4D",
              "Just woke up\n\u521A\u7761\u9192"
            ]
          },
          {
            q: "The question relatives ask first\n\u4EB2\u621A\u7B2C\u4E00\u53E5\u4F1A\u95EE\u4EC0\u4E48\uFF1F",
            options: [
              "Got partner?\n\u6709\u5BF9\u8C61\u5417\uFF1F",
              "How much salary?\n\u85AA\u6C34\u591A\u5C11\uFF1F",
              "Eaten already?\n\u5403\u9971\u4E86\u5417\uFF1F",
              "Gained weight?\n\u80D6\u4E86\u5417\uFF1F"
            ]
          },
          {
            q: "Best kopitiam drink\n\u8336\u5BA4\u6700\u597D\u559D\u7684\u662F\uFF1F",
            options: [
              "Kopi peng",
              "Teh peng\n\u51B0\u5976\u8336",
              "Milo ais\n\u51B0\u7F8E\u7984",
              "Cham"
            ]
          },
          {
            q: "Best CNY snack\n\u6700\u597D\u5403\u7684\u5E74\u997C",
            options: [
              "Pineapple tart\n\u9EC4\u68A8\u631E",
              "Kuih kapit\n\u86CB\u5377",
              "Bak kwa\n\u8089\u5E72",
              "Peanut cookies\n\u82B1\u751F\u997C"
            ]
          },
          {
            q: "Best place to hide from the heat\n\u6700\u597D\u7684\u907F\u6691\u5730\u65B9",
            options: [
              "Mall\n\u5546\u573A",
              "Cinema\n\u620F\u9662",
              "Car\n\u8F66\u91CC",
              "Under the fan\n\u98CE\u6247\u4E0B"
            ]
          },
          {
            q: "What the group chat is mostly for\n\u7FA4\u7EC4\u4E3B\u8981\u7528\u6765\u505A\u4EC0\u4E48\uFF1F",
            options: [
              "Food photos\n\u53D1\u7F8E\u98DF\u7167",
              "Good morning flowers\n\u65E9\u5B89\u82B1\u56FE",
              "Planning nothing\n\u8BA1\u5212\u534A\u5929\u6CA1\u7ED3\u679C",
              "Forwarded news\n\u8F6C\u53D1\u65B0\u95FB"
            ]
          },
          {
            q: "The best steamboat item\n\u706B\u9505\u6700\u597D\u5403\u7684\u6599",
            options: [
              "Fish ball\n\u9C7C\u4E38",
              "Meat slices\n\u8089\u7247",
              "Mushroom\n\u83C7",
              "Noodles\n\u9762"
            ]
          },
          {
            q: "Best Christmas trip\n\u6700\u68D2\u7684\u5723\u8BDE\u65C5\u884C",
            options: [
              "Genting\n\u4E91\u9876",
              "Penang\n\u69DF\u57CE",
              "Japan\n\u65E5\u672C",
              "Stay home\n\u5F85\u5728\u5BB6"
            ]
          }
        ],
        taglineZh: "\u60F3\u5F97\u8DDF\u5927\u5BB6\u4E00\u6837",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u9009\u62E9",
          "\u9009\u4F60\u89C9\u5F97\u6700\u591A\u4EBA\u4F1A\u9009\u7684",
          "\u8DDF\u5927\u5BB6\u9009\u4E00\u6837\u5C31\u5F97\u5206"
        ],
        minutes: 3,
        ready: true,
        cat: "together"
      },
      {
        id: "nobody-orders-that",
        name: "Nobody Wants That Present",
        nameZh: "\u6CA1\u4EBA\u8981\u7684\u793C\u7269",
        type: "vote",
        icon: "\u{1F9E6}",
        tagline: "Win by choosing what others will not",
        rules: [
          "See the choices on the TV",
          "Pick the one you think few will pick",
          "The least popular pick wins"
        ],
        minPlayers: 4,
        tags: [
          "funny",
          "luck",
          "seated",
          "food",
          "gifts"
        ],
        options: {
          rounds: 6,
          seconds: 12,
          of: "options",
          win: "minority"
        },
        content: [
          {
            q: "Pick a present\n\u9009\u4E00\u4EFD\u793C\u7269",
            options: [
              "Ang pow\n\u7EA2\u5305",
              "Voucher\n\u793C\u5238",
              "Towel set\n\u6BDB\u5DFE\u793C\u76D2",
              "Mystery hamper\n\u795E\u79D8\u793C\u7BEE"
            ]
          },
          {
            q: "Pick a Christmas outfit\n\u9009\u4E00\u5957\u5723\u8BDE\u88C5",
            options: [
              "Red shirt\n\u7EA2\u8863\u670D",
              "Santa hat\n\u5723\u8BDE\u5E3D",
              "Antlers\n\u9E7F\u89D2",
              "Full Santa suit\n\u6574\u5957\u5723\u8BDE\u8001\u4EBA\u88C5"
            ]
          },
          {
            q: "Pick a drink\n\u9009\u4E00\u676F\u996E\u6599",
            options: [
              "Teh tarik\n\u62C9\u8336",
              "Kopi peng",
              "Barley\n\u858F\u7C73\u6C34",
              "Bitter gourd juice\n\u82E6\u74DC\u6C41"
            ]
          },
          {
            q: "Pick a job at the party\n\u9009\u6D3E\u5BF9\u4E0A\u7684\u5DE5\u4F5C",
            options: [
              "Cooking\n\u716E\u4E1C\u897F",
              "Washing\n\u6D17\u7897",
              "Talking to uncles\n\u966A\u5B89\u54E5\u804A\u5929",
              "Taking photos\n\u62CD\u7167"
            ]
          },
          {
            q: "Pick a seat in the sleigh\n\u9009\u96EA\u6A47\u4E0A\u7684\u4F4D\u5B50",
            options: [
              "Front\n\u524D\u9762",
              "Behind Santa\n\u5723\u8BDE\u8001\u4EBA\u540E\u9762",
              "Middle\n\u4E2D\u95F4",
              "With the gifts\n\u8DDF\u793C\u7269\u5750"
            ]
          },
          {
            q: "Pick a lucky number\n\u9009\u4E00\u4E2A\u5E78\u8FD0\u6570\u5B57",
            options: [
              "3",
              "6",
              "8",
              "9"
            ]
          },
          {
            q: "Pick an unlucky number\n\u9009\u4E00\u4E2A\u4E0D\u5409\u5229\u7684\u6570\u5B57",
            options: [
              "4",
              "14",
              "44",
              "13"
            ]
          },
          {
            q: "Pick a dim sum\n\u9009\u4E00\u6837\u70B9\u5FC3",
            options: [
              "Siu mai\n\u70E7\u5356",
              "Har gow\n\u867E\u997A",
              "Chicken feet\n\u51E4\u722A",
              "Egg tart\n\u86CB\u631E"
            ]
          },
          {
            q: "Pick a noodle\n\u9009\u4E00\u79CD\u9762",
            options: [
              "Mee\n\u9EC4\u9762",
              "Bihun\n\u7C73\u7C89",
              "Kuey teow\n\u7CBF\u6761",
              "Lou shu fun\n\u8001\u9F20\u7C89"
            ]
          },
          {
            q: "Pick a Christmas trip\n\u9009\u4E00\u4E2A\u5723\u8BDE\u65C5\u884C",
            options: [
              "Japan\n\u65E5\u672C",
              "Genting\n\u4E91\u9876",
              "Balik kampung\n\u56DE\u4E61",
              "Stay home\n\u5F85\u5728\u5BB6"
            ]
          },
          {
            q: "Pick a stocking\n\u9009\u4E00\u53EA\u5723\u8BDE\u889C",
            options: [
              "New\n\u65B0\u7684",
              "Striped\n\u6761\u7EB9\u7684",
              "One with a hole\n\u7834\u6D1E\u7684",
              "Uncle's old sock\n\u5B89\u54E5\u7684\u65E7\u889C\u5B50"
            ]
          },
          {
            q: "Pick a reindeer to ride\n\u9009\u4E00\u53EA\u9A6F\u9E7F\u6765\u9A91",
            options: [
              "Rudolph\n\u9C81\u9053\u592B",
              "The fat one\n\u80D6\u7684\u90A3\u53EA",
              "The angry one\n\u751F\u6C14\u7684\u90A3\u53EA",
              "The sleepy one\n\u7231\u7761\u7684\u90A3\u53EA"
            ]
          }
        ],
        taglineZh: "\u9009\u522B\u4EBA\u4E0D\u8981\u7684\u5C31\u8D62",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u9009\u62E9",
          "\u9009\u4F60\u89C9\u5F97\u6700\u5C11\u4EBA\u9009\u7684",
          "\u6700\u5C11\u4EBA\u9009\u7684\u8D62"
        ],
        minutes: 3,
        ready: true,
        cat: "together"
      },
      {
        id: "family-group-chat",
        name: "Christmas in the Family Group",
        nameZh: "\u5BB6\u5EAD\u7FA4\u7EC4\u8FC7\u5723\u8BDE",
        type: "caption",
        icon: "\u{1F4F1}",
        tagline: "Uncle has sent 14 Santa stickers",
        rules: [
          "Read the prompt and type your answer",
          "Answers go head to head on the TV",
          "Everyone votes for the funnier one"
        ],
        minPlayers: 4,
        tags: [
          "crazy",
          "funny",
          "seated",
          "family"
        ],
        options: {
          rounds: 2,
          seconds: 45
        },
        content: [
          {
            prompt: "Write the message that makes everyone leave the family group\n\u5199\u4E00\u5219\u4F1A\u8BA9\u5927\u5BB6\u9000\u51FA\u5BB6\u5EAD\u7FA4\u7EC4\u7684\u4FE1\u606F"
          },
          {
            prompt: "Uncle has forwarded a health tip about Christmas. What does it say?\n\u5B89\u54E5\u8F6C\u53D1\u4E86\u5723\u8BDE\u5065\u5EB7\u8D34\u58EB\u3002\u5199\u4E86\u4EC0\u4E48\uFF1F"
          },
          {
            prompt: 'Reply to "Good morning" and a picture of a rose\n\u56DE\u590D\u4E00\u5F20\u201C\u65E9\u5B89\u201D\u73AB\u7470\u82B1\u56FE'
          },
          {
            prompt: "Auntie asks who finished the pineapple tarts. Reply\n\u5B89\u5A23\u95EE\u8C01\u5403\u5B8C\u4E86\u9EC4\u68A8\u631E\u3002\u4F60\u56DE\u4EC0\u4E48\uFF1F"
          },
          {
            prompt: "Santa joins the family group. His first message is...\n\u5723\u8BDE\u8001\u4EBA\u52A0\u5165\u5BB6\u5EAD\u7FA4\u7EC4\u3002\u4ED6\u7684\u7B2C\u4E00\u53E5\u662F\u2026\u2026"
          },
          {
            prompt: "Mum sends a voice message that lasts four minutes. Summarise it\n\u5988\u5988\u53D1\u4E86\u56DB\u5206\u949F\u7684\u8BED\u97F3\u3002\u7528\u4E00\u53E5\u8BDD\u603B\u7ED3"
          },
          {
            prompt: "Write the family group's new name after tonight\n\u4ECA\u665A\u8FC7\u540E\uFF0C\u5BB6\u5EAD\u7FA4\u7EC4\u6539\u4EC0\u4E48\u540D\uFF1F"
          },
          {
            prompt: "Someone sent a photo to the wrong group. What was it?\n\u6709\u4EBA\u628A\u7167\u7247\u53D1\u9519\u7FA4\u7EC4\u3002\u662F\u4EC0\u4E48\u7167\u7247\uFF1F"
          }
        ],
        taglineZh: "\u5B89\u54E5\u5DF2\u7ECF\u53D1\u4E86 14 \u5F20\u5723\u8BDE\u8D34\u56FE",
        rulesZh: [
          "\u770B\u9898\u76EE\uFF0C\u5199\u4E0B\u4F60\u7684\u7B54\u6848",
          "\u7B54\u6848\u5728\u7535\u89C6\u4E0A\u4E24\u4E24\u5BF9\u51B3",
          "\u5927\u5BB6\u6295\u7968\u9009\u66F4\u597D\u7B11\u7684"
        ],
        minutes: 4,
        ready: true,
        cat: "laugh"
      },
      {
        id: "answer-the-relatives",
        name: "Answer the Relatives",
        nameZh: "\u5723\u8BDE\u4EB2\u621A\u7075\u9B42\u62F7\u95EE",
        type: "caption",
        icon: "\u{1F648}",
        tagline: "They ask every Christmas, now fight back",
        rules: [
          "Read the prompt and type your answer",
          "Answers go head to head on the TV",
          "Everyone votes for the funnier one"
        ],
        minPlayers: 4,
        tags: [
          "crazy",
          "funny",
          "seated",
          "family"
        ],
        options: {
          rounds: 2,
          seconds: 45
        },
        content: [
          {
            prompt: '"When are you getting married?"\n\u201C\u51E0\u65F6\u8981\u7ED3\u5A5A\uFF1F\u201D'
          },
          {
            prompt: '"Why so thin already?"\n\u201C\u4E3A\u4EC0\u4E48\u8FD9\u4E48\u7626\uFF1F\u201D'
          },
          {
            prompt: '"Why so fat already?"\n\u201C\u4E3A\u4EC0\u4E48\u8FD9\u4E48\u80D6\uFF1F\u201D'
          },
          {
            prompt: '"How much is your salary now?"\n\u201C\u73B0\u5728\u85AA\u6C34\u591A\u5C11\uFF1F\u201D'
          },
          {
            prompt: '"Your cousin bought a house. What about you?"\n\u201C\u4F60\u8868\u54E5\u4E70\u623F\u5B50\u4E86\uFF0C\u4F60\u5462\uFF1F\u201D'
          },
          {
            prompt: '"So when is the next baby?"\n\u201C\u51E0\u65F6\u751F\u4E0B\u4E00\u4E2A\uFF1F\u201D'
          },
          {
            prompt: '"Still playing games at this age?"\n\u201C\u8FD9\u4E48\u5927\u8FD8\u73A9\u6E38\u620F\uFF1F\u201D'
          },
          {
            prompt: '"Why did you only bring one gift?"\n\u201C\u4E3A\u4EC0\u4E48\u53EA\u5E26\u4E00\u4EFD\u793C\u7269\uFF1F\u201D'
          }
        ],
        taglineZh: "\u4ED6\u4EEC\u6BCF\u5E74\u90FD\u95EE\uFF0C\u73B0\u5728\u8F6E\u5230\u4F60\u53CD\u51FB",
        rulesZh: [
          "\u770B\u9898\u76EE\uFF0C\u5199\u4E0B\u4F60\u7684\u7B54\u6848",
          "\u7B54\u6848\u5728\u7535\u89C6\u4E0A\u4E24\u4E24\u5BF9\u51B3",
          "\u5927\u5BB6\u6295\u7968\u9009\u66F4\u597D\u7B11\u7684"
        ],
        minutes: 4,
        ready: true,
        cat: "laugh"
      },
      {
        id: "caption-this",
        name: "Caption This",
        nameZh: "\u770B\u56FE\u8BF4\u6545\u4E8B",
        type: "caption",
        icon: "\u{1F5BC}\uFE0F",
        tagline: "What is going on here?",
        rules: [
          "Look at the emoji scene on the TV",
          "Type a funny caption",
          "Everyone votes, two at a time"
        ],
        minPlayers: 4,
        tags: [
          "funny",
          "seated"
        ],
        options: {
          rounds: 2,
          seconds: 45
        },
        content: [
          {
            prompt: "\u{1F385}\u{1F6F5}\u{1F327}\uFE0F What is Santa thinking?\n\u5723\u8BDE\u8001\u4EBA\u5728\u60F3\u4EC0\u4E48\uFF1F"
          },
          {
            prompt: "\u{1F98C}\u{1F35C}\u{1F62D} What happened to Rudolph?\n\u9C81\u9053\u592B\u600E\u4E48\u4E86\uFF1F"
          },
          {
            prompt: "\u26C4\u{1F31E}\u{1F9CB} What are his last words?\n\u4ED6\u6700\u540E\u8BF4\u4E86\u4EC0\u4E48\uFF1F"
          },
          {
            prompt: "\u{1F981}\u{1F96C}\u{1F92E} What did the lion say?\n\u72EE\u5B50\u8BF4\u4EC0\u4E48\uFF1F"
          },
          {
            prompt: "\u{1F475}\u{1F4F1}\u{1F631} What did Auntie just read?\n\u5B89\u5A23\u521A\u521A\u770B\u5230\u4EC0\u4E48\uFF1F"
          },
          {
            prompt: "\u{1F384}\u{1F408}\u{1F3DA}\uFE0F What is the cat thinking?\n\u732B\u5728\u60F3\u4EC0\u4E48\uFF1F"
          },
          {
            prompt: "\u{1F468}\u200D\u{1F373}\u{1F525}\u{1F41F} What do you tell the guests?\n\u4F60\u600E\u4E48\u8DDF\u5BA2\u4EBA\u8BF4\uFF1F"
          },
          {
            prompt: "\u{1F697}\u{1F697}\u{1F697}\u{1F385} What does Santa tell the boss?\n\u5723\u8BDE\u8001\u4EBA\u600E\u4E48\u8DDF\u8001\u677F\u8BF4\uFF1F"
          }
        ],
        taglineZh: "\u8FD9\u91CC\u5230\u5E95\u53D1\u751F\u4EC0\u4E48\u4E8B\uFF1F",
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u8868\u60C5\u753B\u9762",
          "\u5199\u4E00\u53E5\u597D\u7B11\u7684\u8BDD",
          "\u4E24\u4E2A\u4E24\u4E2A\u6BD4\uFF0C\u5927\u5BB6\u6295\u7968"
        ],
        minutes: 4,
        ready: true,
        cat: "laugh"
      },
      {
        id: "santas-voicemail",
        name: "Santa Calls Malaysia",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u6765\u7535",
        type: "caption",
        icon: "\u{1F4DE}",
        tagline: "Leave him a message after the tone",
        rules: [
          "Read the prompt and type your answer",
          "Answers go head to head on the TV",
          "Everyone votes for the funnier one"
        ],
        minPlayers: 4,
        tags: [
          "crazy",
          "funny",
          "seated",
          "local"
        ],
        options: {
          rounds: 2,
          seconds: 45
        },
        content: [
          {
            prompt: "Leave Santa a voicemail: your condo has no chimney\n\u7ED9\u5723\u8BDE\u8001\u4EBA\u7559\u8A00\uFF1A\u4F60\u7684\u516C\u5BD3\u6CA1\u6709\u70DF\u56F1"
          },
          {
            prompt: "Leave Santa a voicemail: he parked in front of your gate\n\u7ED9\u5723\u8BDE\u8001\u4EBA\u7559\u8A00\uFF1A\u4ED6\u6321\u4F4F\u4F60\u5BB6\u95E8\u53E3"
          },
          {
            prompt: "Leave Santa a voicemail: the reindeer ate Grandma's plants\n\u7ED9\u5723\u8BDE\u8001\u4EBA\u7559\u8A00\uFF1A\u9A6F\u9E7F\u5403\u4E86\u963F\u5B37\u7684\u82B1"
          },
          {
            prompt: "Leave Santa a voicemail: you want cash, not a present\n\u7ED9\u5723\u8BDE\u8001\u4EBA\u7559\u8A00\uFF1A\u4F60\u8981\u73B0\u91D1\uFF0C\u4E0D\u8981\u793C\u7269"
          },
          {
            prompt: "Leave Santa a voicemail from the condo security guard\n\u4EE5\u516C\u5BD3\u4FDD\u5B89\u7684\u8EAB\u4EFD\u7ED9\u5723\u8BDE\u8001\u4EBA\u7559\u8A00"
          },
          {
            prompt: "Leave Santa a voicemail: he forgot to take off his shoes\n\u7ED9\u5723\u8BDE\u8001\u4EBA\u7559\u8A00\uFF1A\u4ED6\u8FDB\u95E8\u6CA1\u8131\u978B"
          },
          {
            prompt: "Leave Santa a voicemail from the food delivery rider he overtook\n\u4EE5\u88AB\u4ED6\u8D85\u8F66\u7684\u5916\u5356\u5458\u8EAB\u4EFD\u7559\u8A00"
          },
          {
            prompt: "Leave Santa a voicemail bargaining for a better gift\n\u7ED9\u5723\u8BDE\u8001\u4EBA\u7559\u8A00\uFF1A\u8BB2\u4EF7\u6362\u66F4\u597D\u7684\u793C\u7269"
          }
        ],
        taglineZh: "\u542C\u5230\u54D4\u4E00\u58F0\u540E\u8BF7\u7559\u8A00",
        rulesZh: [
          "\u770B\u9898\u76EE\uFF0C\u5199\u4E0B\u4F60\u7684\u7B54\u6848",
          "\u7B54\u6848\u5728\u7535\u89C6\u4E0A\u4E24\u4E24\u5BF9\u51B3",
          "\u5927\u5BB6\u6295\u7968\u9009\u66F4\u597D\u7B11\u7684"
        ],
        minutes: 4,
        ready: true,
        cat: "laugh"
      },
      {
        id: "one-star-review",
        name: "One-Star Christmas",
        nameZh: "\u5723\u8BDE\u4E00\u661F\u5DEE\u8BC4",
        type: "caption",
        icon: "\u2B50",
        tagline: "Terrible reviews of lovely things",
        rules: [
          "Read the prompt and type your answer",
          "Answers go head to head on the TV",
          "Everyone votes for the funnier one"
        ],
        minPlayers: 4,
        tags: [
          "crazy",
          "funny",
          "seated"
        ],
        options: {
          rounds: 2,
          seconds: 45
        },
        content: [
          {
            prompt: "Write a one-star review of the North Pole, by a Malaysian\n\u5927\u9A6C\u4EBA\u7ED9\u5317\u6781\u5199\u4E00\u661F\u5DEE\u8BC4"
          },
          {
            prompt: "Write a one-star review of Santa's sleigh as an e-hailing ride\n\u628A\u96EA\u6A47\u5F53\u7535\u53EC\u8F66\uFF0C\u5199\u4E00\u661F\u5DEE\u8BC4"
          },
          {
            prompt: "Write a one-star review of Christmas turkey\n\u7ED9\u5723\u8BDE\u706B\u9E21\u5199\u4E00\u661F\u5DEE\u8BC4"
          },
          {
            prompt: "Write a one-star review of snow\n\u7ED9\u96EA\u5199\u4E00\u661F\u5DEE\u8BC4"
          },
          {
            prompt: "Write a one-star review of this party\n\u7ED9\u4ECA\u665A\u7684\u6D3E\u5BF9\u5199\u4E00\u661F\u5DEE\u8BC4"
          },
          {
            prompt: "Write a one-star review of a five-star hotel with no chilli\n\u7ED9\u6CA1\u6709\u8FA3\u6912\u7684\u4E94\u661F\u9152\u5E97\u5199\u4E00\u661F\u5DEE\u8BC4"
          },
          {
            prompt: "Write a one-star review of Rudolph as a pet\n\u628A\u9C81\u9053\u592B\u5F53\u5BA0\u7269\uFF0C\u5199\u4E00\u661F\u5DEE\u8BC4"
          },
          {
            prompt: "Write a one-star review of durian, by Santa\n\u5723\u8BDE\u8001\u4EBA\u7ED9\u69B4\u83B2\u5199\u4E00\u661F\u5DEE\u8BC4"
          }
        ],
        taglineZh: "\u628A\u7F8E\u597D\u7684\u4E1C\u897F\u9A82\u5F97\u4E00\u6587\u4E0D\u503C",
        rulesZh: [
          "\u770B\u9898\u76EE\uFF0C\u5199\u4E0B\u4F60\u7684\u7B54\u6848",
          "\u7B54\u6848\u5728\u7535\u89C6\u4E0A\u4E24\u4E24\u5BF9\u51B3",
          "\u5927\u5BB6\u6295\u7968\u9009\u66F4\u597D\u7B11\u7684"
        ],
        minutes: 4,
        ready: true,
        cat: "laugh"
      },
      {
        id: "fusion-menu",
        name: "Christmas Fusion Menu",
        nameZh: "\u5723\u8BDE\u521B\u610F\u83DC\u5355",
        type: "caption",
        icon: "\u{1F468}\u200D\u{1F373}",
        tagline: "Christmas dinner meets pasar malam",
        rules: [
          "Read the prompt and type your answer",
          "Answers go head to head on the TV",
          "Everyone votes for the funnier one"
        ],
        minPlayers: 4,
        tags: [
          "crazy",
          "funny",
          "seated",
          "food",
          "local"
        ],
        options: {
          rounds: 2,
          seconds: 45
        },
        content: [
          {
            prompt: "Invent a dish: turkey meets nasi lemak. Name it\n\u706B\u9E21\u9047\u4E0A\u6930\u6D46\u996D\uFF0C\u7ED9\u8FD9\u9053\u83DC\u53D6\u540D"
          },
          {
            prompt: "Invent a new bubble tea flavour for Christmas\n\u53D1\u660E\u4E00\u79CD\u5723\u8BDE\u73CD\u73E0\u5976\u8336\u53E3\u5473"
          },
          {
            prompt: "Invent a pizza your grandmother would throw at you\n\u53D1\u660E\u4E00\u79CD\u4F1A\u88AB\u963F\u5B37\u4E22\u8FC7\u6765\u7684\u62AB\u8428"
          },
          {
            prompt: "Invent a dish to cure a broken heart\n\u53D1\u660E\u4E00\u9053\u6CBB\u5931\u604B\u7684\u83DC"
          },
          {
            prompt: "Name a hawker stall run by Santa\n\u5723\u8BDE\u8001\u4EBA\u6446\u5C0F\u8D29\u6863\uFF0C\u6863\u540D\u53EB\u4EC0\u4E48\uFF1F"
          },
          {
            prompt: "Invent a log cake that only Malaysians would buy\n\u53D1\u660E\u53EA\u6709\u5927\u9A6C\u4EBA\u4F1A\u4E70\u7684\u5723\u8BDE\u86CB\u7CD5"
          },
          {
            prompt: "Invent a steamboat soup nobody asked for\n\u53D1\u660E\u6CA1\u4EBA\u8981\u7684\u706B\u9505\u6C64\u5E95"
          },
          {
            prompt: "Invent a dish that uses all the leftovers from tonight\n\u7528\u4ECA\u665A\u5168\u90E8\u5269\u83DC\u53D1\u660E\u4E00\u9053\u83DC"
          }
        ],
        taglineZh: "\u5723\u8BDE\u5927\u9910\u9047\u4E0A\u591C\u5E02",
        rulesZh: [
          "\u770B\u9898\u76EE\uFF0C\u5199\u4E0B\u4F60\u7684\u7B54\u6848",
          "\u7B54\u6848\u5728\u7535\u89C6\u4E0A\u4E24\u4E24\u5BF9\u51B3",
          "\u5927\u5BB6\u6295\u7968\u9009\u66F4\u597D\u7B11\u7684"
        ],
        minutes: 4,
        ready: true,
        cat: "laugh"
      },
      {
        id: "excuse-master",
        name: "Christmas Excuse Master",
        nameZh: "\u5723\u8BDE\u501F\u53E3\u5927\u738B",
        type: "caption",
        icon: "\u{1F648}",
        tagline: "Late again? Explain to Santa",
        rules: [
          "Read the prompt and type your answer",
          "Answers go head to head on the TV",
          "Everyone votes for the funnier one"
        ],
        minPlayers: 4,
        tags: [
          "crazy",
          "funny",
          "seated"
        ],
        options: {
          rounds: 2,
          seconds: 45
        },
        content: [
          {
            prompt: "Why are you two hours late to the Christmas party?\n\u4E3A\u4EC0\u4E48\u5723\u8BDE\u6D3E\u5BF9\u8FDF\u5230\u4E24\u5C0F\u65F6\uFF1F"
          },
          {
            prompt: "Why did you forget to bring the gift?\n\u4E3A\u4EC0\u4E48\u5FD8\u4E86\u5E26\u793C\u7269\uFF1F"
          },
          {
            prompt: "Why is there a scratch on your father's car?\n\u4E3A\u4EC0\u4E48\u4F60\u7238\u7238\u7684\u8F66\u522E\u82B1\u4E86\uFF1F"
          },
          {
            prompt: "Why did you not reply for three days?\n\u4E3A\u4EC0\u4E48\u4E09\u5929\u90FD\u6CA1\u56DE\u4FE1\u606F\uFF1F"
          },
          {
            prompt: "Why is the last chicken wing on your plate?\n\u4E3A\u4EC0\u4E48\u6700\u540E\u4E00\u53EA\u9E21\u7FC5\u5728\u4F60\u76D8\u91CC\uFF1F"
          },
          {
            prompt: "Why did you miss the reunion dinner?\n\u4E3A\u4EC0\u4E48\u6CA1\u56DE\u6765\u5403\u56E2\u5706\u996D\uFF1F"
          },
          {
            prompt: "Why are you wearing pyjamas at the mall?\n\u4E3A\u4EC0\u4E48\u7A7F\u7761\u8863\u53BB\u5546\u573A\uFF1F"
          },
          {
            prompt: "Why did Santa skip your house?\n\u4E3A\u4EC0\u4E48\u5723\u8BDE\u8001\u4EBA\u8DF3\u8FC7\u4F60\u5BB6\uFF1F"
          }
        ],
        taglineZh: "\u53C8\u8FDF\u5230\uFF1F\u8DDF\u5723\u8BDE\u8001\u4EBA\u89E3\u91CA",
        rulesZh: [
          "\u770B\u9898\u76EE\uFF0C\u5199\u4E0B\u4F60\u7684\u7B54\u6848",
          "\u7B54\u6848\u5728\u7535\u89C6\u4E0A\u4E24\u4E24\u5BF9\u51B3",
          "\u5927\u5BB6\u6295\u7968\u9009\u66F4\u597D\u7B11\u7684"
        ],
        minutes: 4,
        ready: true,
        cat: "laugh"
      },
      {
        id: "headline-news",
        name: "Tomorrow's Headline",
        nameZh: "\u660E\u5929\u7684\u5934\u6761",
        type: "caption",
        icon: "\u{1F4F0}",
        tagline: "Write the news before it happens",
        rules: [
          "Read the prompt and type your answer",
          "Answers go head to head on the TV",
          "Everyone votes for the funnier one"
        ],
        minPlayers: 4,
        tags: [
          "funny",
          "seated"
        ],
        options: {
          rounds: 2,
          seconds: 45
        },
        content: [
          {
            prompt: "Headline: Santa caught in a KL traffic jam\n\u5934\u6761\uFF1A\u5723\u8BDE\u8001\u4EBA\u5728\u5409\u9686\u5761\u585E\u8F66"
          },
          {
            prompt: "Headline: what really happened at this party\n\u5934\u6761\uFF1A\u8FD9\u573A\u6D3E\u5BF9\u7684\u771F\u76F8"
          },
          {
            prompt: "Headline: durian banned from the sleigh\n\u5934\u6761\uFF1A\u96EA\u6A47\u7981\u6B62\u5E26\u69B4\u83B2"
          },
          {
            prompt: "Headline: a snowman moves to Malaysia\n\u5934\u6761\uFF1A\u96EA\u4EBA\u642C\u6765\u5927\u9A6C"
          },
          {
            prompt: "Headline: auntie wins something unusual\n\u5934\u6761\uFF1A\u5B89\u5A23\u8D62\u4E86\u5947\u602A\u7684\u5956"
          },
          {
            prompt: "Headline: scientists discover why we say lah\n\u5934\u6761\uFF1A\u79D1\u5B66\u5BB6\u53D1\u73B0\u6211\u4EEC\u4E3A\u4EC0\u4E48\u7231\u8BF4 lah"
          },
          {
            prompt: "Headline: Rudolph joins a lion dance troupe\n\u5934\u6761\uFF1A\u9C81\u9053\u592B\u52A0\u5165\u821E\u72EE\u56E2"
          },
          {
            prompt: "Headline: the biggest yee sang goes wrong\n\u5934\u6761\uFF1A\u53F2\u4E0A\u6700\u5927\u635E\u751F\u51FA\u4E8B\u4E86"
          }
        ],
        taglineZh: "\u4E8B\u60C5\u8FD8\u6CA1\u53D1\u751F\u5C31\u5148\u5199\u65B0\u95FB",
        rulesZh: [
          "\u770B\u9898\u76EE\uFF0C\u5199\u4E0B\u4F60\u7684\u7B54\u6848",
          "\u7B54\u6848\u5728\u7535\u89C6\u4E0A\u4E24\u4E24\u5BF9\u51B3",
          "\u5927\u5BB6\u6295\u7968\u9009\u66F4\u597D\u7B11\u7684"
        ],
        minutes: 4,
        ready: true,
        cat: "laugh"
      },
      {
        id: "pong",
        name: "Christmas Pong!",
        nameZh: "\u5723\u8BDE\u78B0",
        type: "react",
        icon: "\u{1F004}",
        tagline: "See the red tile, shout and tap",
        rules: [
          "Things flash on the TV",
          "Tap only for the mahjong tile",
          "Tap the wrong thing and you pay"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "seated",
          "local"
        ],
        options: {
          rounds: 7,
          target: "\u{1F004}",
          decoys: [
            "\u{1F0CF}",
            "\u{1F3B4}",
            "\u{1F9E7}",
            "\u{1F3B2}",
            "\u{1F7E5}"
          ]
        },
        content: [],
        taglineZh: "\u770B\u5230\u7EA2\u4E2D\u5C31\u558A\u3001\u5C31\u70B9",
        rulesZh: [
          "\u7535\u89C6\u4E0A\u95EA\u8FC7\u5F88\u591A\u4E1C\u897F",
          "\u53EA\u6709\u9EBB\u5C06\u724C\u624D\u70B9",
          "\u70B9\u9519\u8981\u6263\u5206"
        ],
        minutes: 1,
        ready: true,
        cat: "race"
      },
      {
        id: "sale-hunter",
        name: "Sale Hunter",
        nameZh: "\u62A2\u5E74\u7EC8\u6298\u6263",
        type: "react",
        icon: "\u{1F6CD}\uFE0F",
        tagline: "Year-end sale, faster than the aunties",
        rules: [
          "Many things flash past",
          "Tap only for the wrapped gift",
          "Grab the wrong item and you pay"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "seated",
          "family",
          "money"
        ],
        options: {
          rounds: 6,
          target: "\u{1F381}",
          decoys: [
            "\u{1F9E7}",
            "\u{1F4E6}",
            "\u{1F9F0}",
            "\u{1F6CD}\uFE0F",
            "\u{1F4BC}"
          ]
        },
        content: [],
        taglineZh: "\u5E74\u7EC8\u5927\u51CF\u4EF7\uFF0C\u8981\u6BD4\u5B89\u5A23\u5FEB",
        rulesZh: [
          "\u5F88\u591A\u4E1C\u897F\u5FEB\u901F\u95EA\u8FC7",
          "\u53EA\u70B9\u5305\u597D\u7684\u793C\u7269",
          "\u62A2\u9519\u4E1C\u897F\u8981\u6263\u5206"
        ],
        minutes: 1,
        ready: true,
        cat: "race"
      },
      {
        id: "lucky-seconds",
        name: "Lucky Sleigh Seconds",
        nameZh: "\u5E78\u8FD0\u79D2\u6570",
        type: "timing",
        icon: "\u23F0",
        tagline: "The seconds are the answer",
        rules: [
          "Work out the number in the riddle",
          "Count that many seconds in your head",
          "Tap; closest to the exact time wins"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "seated"
        ],
        options: {
          rounds: 4
        },
        content: [
          {
            q: "Tap after the luckiest number of seconds\n\u6700\u65FA\u7684\u6570\u5B57\u662F\u51E0\uFF0C\u5C31\u51E0\u79D2\u540E\u70B9",
            seconds: 8
          },
          {
            q: "Tap after the number of seconds we never want\n\u6700\u4E0D\u5409\u5229\u7684\u6570\u5B57\u662F\u51E0\uFF0C\u5C31\u51E0\u79D2\u540E\u70B9",
            seconds: 4
          },
          {
            q: "Tap after as many seconds as Santa has reindeer, with Rudolph\n\u8FDE\u9C81\u9053\u592B\uFF0C\u5723\u8BDE\u8001\u4EBA\u6709\u51E0\u53EA\u9A6F\u9E7F\uFF0C\u5C31\u51E0\u79D2\u540E\u70B9",
            seconds: 9
          },
          {
            q: "Tap after as many seconds as there are zodiac animals\n\u6709\u51E0\u4E2A\u751F\u8096\uFF0C\u5C31\u51E0\u79D2\u540E\u70B9",
            seconds: 12
          },
          {
            q: "Tap after as many seconds as two pairs of chopsticks\n\u4E24\u53CC\u7B77\u5B50\u6709\u51E0\u652F\uFF0C\u5C31\u51E0\u79D2\u540E\u70B9",
            seconds: 4
          },
          {
            q: "Tap after as many seconds as there are letters in DURIAN\nDURIAN \u6709\u51E0\u4E2A\u5B57\u6BCD\uFF0C\u5C31\u51E0\u79D2\u540E\u70B9",
            seconds: 6
          },
          {
            q: "Tap after as many seconds as a mahjong table has players, doubled\n\u4E00\u684C\u9EBB\u5C06\u7684\u4EBA\u6570\u4E58\u4E8C\uFF0C\u5C31\u51E0\u79D2\u540E\u70B9",
            seconds: 8
          },
          {
            q: "Tap after as many seconds as there are letters in KLCC, plus one\nKLCC \u7684\u5B57\u6BCD\u6570\u52A0\u4E00\uFF0C\u5C31\u51E0\u79D2\u540E\u70B9",
            seconds: 5
          }
        ],
        taglineZh: "\u7B54\u6848\u5C31\u662F\u79D2\u6570",
        rulesZh: [
          "\u7B97\u51FA\u8C1C\u8BED\u91CC\u7684\u6570\u5B57",
          "\u5728\u5FC3\u91CC\u6570\u8FD9\u4E48\u591A\u79D2",
          "\u70B9\u4E0B\u53BB\uFF0C\u6700\u63A5\u8FD1\u7684\u8D62"
        ],
        minutes: 2,
        ready: true,
        cat: "race"
      },
      {
        id: "waiting-for-a-table",
        name: "Waiting for Santa",
        nameZh: "\u7B49\u5723\u8BDE\u8001\u4EBA",
        type: "timing",
        icon: "\u{1F971}",
        tagline: "He says five minutes, we count thirty seconds",
        rules: [
          "The TV names a long time",
          "Everyone chats to distract you",
          "Tap when you think it is up"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "seated"
        ],
        options: {
          rounds: 2,
          min: 20,
          max: 35
        },
        content: [],
        taglineZh: "\u4ED6\u8BF4\u4E94\u5206\u949F\uFF0C\u6211\u4EEC\u6570\u4E09\u5341\u79D2",
        rulesZh: [
          "\u7535\u89C6\u8BF4\u4E00\u4E2A\u5F88\u957F\u7684\u65F6\u95F4",
          "\u5927\u5BB6\u6545\u610F\u804A\u5929\u8BA9\u4F60\u5206\u5FC3",
          "\u89C9\u5F97\u65F6\u95F4\u5230\u4E86\u5C31\u70B9"
        ],
        minutes: 2,
        ready: true,
        cat: "race"
      },
      {
        id: "where-are-we",
        name: "Where Is the Party?",
        nameZh: "\u5723\u8BDE\u6D3E\u5BF9\u5728\u54EA\u91CC",
        type: "imposter",
        icon: "\u{1F4CD}",
        tagline: "One of you went to the wrong party",
        rules: [
          "Your phone shows where you are",
          "Describe the place without naming it",
          "Vote out whoever is somewhere else"
        ],
        minPlayers: 4,
        tags: [
          "competitive",
          "seated"
        ],
        options: {
          rounds: 2,
          talkSeconds: 120
        },
        content: [
          {
            word: "kopitiam\n\u8336\u5BA4",
            other: "mamak stall\n\u561B\u561B\u6863"
          },
          {
            word: "Genting\n\u4E91\u9876",
            other: "Cameron Highlands\n\u91D1\u9A6C\u4ED1"
          },
          {
            word: "wet market\n\u5DF4\u5239",
            other: "supermarket\n\u8D85\u5E02"
          },
          {
            word: "wedding dinner\n\u5A5A\u5BB4",
            other: "reunion dinner\n\u56E2\u5706\u996D"
          },
          {
            word: "karaoke room\nK\u6B4C\u623F",
            other: "concert\n\u6F14\u5531\u4F1A"
          },
          {
            word: "LRT",
            other: "bus\n\u5DF4\u58EB"
          },
          {
            word: "temple\n\u5E99",
            other: "church\n\u6559\u5802"
          },
          {
            word: "cinema\n\u620F\u9662",
            other: "living room\n\u5BA2\u5385"
          },
          {
            word: "dentist\n\u7259\u533B\u8BCA\u6240",
            other: "hair salon\n\u7406\u53D1\u5E97"
          },
          {
            word: "Penang beach\n\u69DF\u57CE\u6D77\u8FB9",
            other: "swimming pool\n\u6E38\u6CF3\u6C60"
          }
        ],
        taglineZh: "\u6709\u4E00\u4E2A\u4EBA\u53BB\u9519\u4E86\u6D3E\u5BF9",
        rulesZh: [
          "\u624B\u673A\u663E\u793A\u4F60\u5728\u54EA\u91CC",
          "\u5F62\u5BB9\u90A3\u4E2A\u5730\u65B9\uFF0C\u4E0D\u80FD\u8BF4\u540D\u5B57",
          "\u6295\u7968\u627E\u51FA\u5728\u522B\u5904\u7684\u4EBA"
        ],
        minutes: 6,
        ready: true,
        cat: "bluff"
      },
      {
        id: "silent-undercover",
        name: "Silent Undercover Elf",
        nameZh: "\u65E0\u58F0\u5367\u5E95\u7CBE\u7075",
        type: "imposter",
        icon: "\u{1F910}",
        tagline: "Act your word, trust nobody",
        rules: [
          "Your phone shows a secret action",
          "Act it out together, no talking",
          "Vote out whoever acts differently"
        ],
        minPlayers: 4,
        tags: [
          "competitive",
          "seated"
        ],
        options: {
          rounds: 2,
          talkSeconds: 60
        },
        content: [
          {
            word: "pulling teh tarik\n\u62C9\u62C9\u8336",
            other: "pouring water\n\u5012\u6C34"
          },
          {
            word: "tossing yee sang\n\u635E\u751F",
            other: "stir-frying\n\u7092\u83DC"
          },
          {
            word: "playing mahjong\n\u6253\u9EBB\u5C06",
            other: "typing\n\u6253\u5B57"
          },
          {
            word: "lion dance\n\u821E\u72EE",
            other: "dragon dance\n\u821E\u9F99"
          },
          {
            word: "wrapping dumplings\n\u5305\u6C34\u997A",
            other: "folding paper\n\u6298\u7EB8"
          },
          {
            word: "riding a motorbike\n\u9A91\u6469\u6258",
            other: "riding a horse\n\u9A91\u9A6C"
          },
          {
            word: "opening a durian\n\u5F00\u69B4\u83B2",
            other: "chopping wood\n\u5288\u67F4"
          },
          {
            word: "wrapping a gift\n\u5305\u793C\u7269",
            other: "folding clothes\n\u6298\u8863\u670D"
          }
        ],
        taglineZh: "\u6F14\u51FA\u4F60\u7684\u8BCD\uFF0C\u8C01\u90FD\u522B\u4FE1",
        rulesZh: [
          "\u624B\u673A\u663E\u793A\u4E00\u4E2A\u79D8\u5BC6\u52A8\u4F5C",
          "\u5927\u5BB6\u4E00\u8D77\u6F14\uFF0C\u4E0D\u80FD\u8BF4\u8BDD",
          "\u6295\u7968\u627E\u51FA\u52A8\u4F5C\u4E0D\u540C\u7684\u4EBA"
        ],
        minutes: 4,
        ready: true,
        cat: "act"
      },
      {
        id: "dont-kena-saman",
        name: "Santa Kena Saman",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u88AB\u6284\u724C",
        type: "spot",
        icon: "\u{1F697}",
        tagline: "Park the sleigh, avoid the officer",
        rules: [
          "Pick a parking spot on your phone",
          "The officer visits one spot",
          "Kena saman and you score nothing"
        ],
        minPlayers: 2,
        tags: [
          "easy",
          "calm",
          "luck",
          "seated",
          "local"
        ],
        options: {
          rounds: 5,
          seconds: 12,
          bad: 1
        },
        content: [
          {
            q: "Santa needs parking for ten minutes only.\n\u5723\u8BDE\u8001\u4EBA\u53EA\u505C\u5341\u5206\u949F\u800C\u5DF2\u3002",
            options: [
              "Yellow line\n\u9EC4\u7EBF",
              "Behind the bank\n\u94F6\u884C\u540E\u9762",
              "Under the tree\n\u6811\u4E0B",
              "In front of the gate\n\u4EBA\u5BB6\u95E8\u53E3"
            ]
          },
          {
            q: "The mall car park is full, as always.\n\u5546\u573A\u505C\u8F66\u573A\u53C8\u6EE1\u4E86\u3002",
            options: [
              "Yellow line\n\u9EC4\u7EBF",
              "Behind the bank\n\u94F6\u884C\u540E\u9762",
              "Under the tree\n\u6811\u4E0B",
              "In front of the gate\n\u4EBA\u5BB6\u95E8\u53E3"
            ]
          },
          {
            q: 'Uncle says "here can park, no problem".\n\u5B89\u54E5\u8BF4\uFF1A\u201C\u8FD9\u91CC\u53EF\u4EE5\u505C\uFF0C\u6CA1\u4E8B\u7684\u3002\u201D',
            options: [
              "Yellow line\n\u9EC4\u7EBF",
              "Behind the bank\n\u94F6\u884C\u540E\u9762",
              "Under the tree\n\u6811\u4E0B",
              "In front of the gate\n\u4EBA\u5BB6\u95E8\u53E3"
            ]
          },
          {
            q: "Everyone else is parking there too.\n\u5927\u5BB6\u90FD\u505C\u5728\u90A3\u91CC\u3002",
            options: [
              "Yellow line\n\u9EC4\u7EBF",
              "Behind the bank\n\u94F6\u884C\u540E\u9762",
              "Under the tree\n\u6811\u4E0B",
              "In front of the gate\n\u4EBA\u5BB6\u95E8\u53E3"
            ]
          },
          {
            q: "You hear a whistle.\n\u4F60\u542C\u5230\u54E8\u5B50\u58F0\u3002",
            options: [
              "Yellow line\n\u9EC4\u7EBF",
              "Behind the bank\n\u94F6\u884C\u540E\u9762",
              "Under the tree\n\u6811\u4E0B",
              "In front of the gate\n\u4EBA\u5BB6\u95E8\u53E3"
            ]
          },
          {
            q: "The meter is broken. Probably.\n\u505C\u8F66\u8868\u574F\u4E86\uFF0C\u5E94\u8BE5\u662F\u3002",
            options: [
              "Yellow line\n\u9EC4\u7EBF",
              "Behind the bank\n\u94F6\u884C\u540E\u9762",
              "Under the tree\n\u6811\u4E0B",
              "In front of the gate\n\u4EBA\u5BB6\u95E8\u53E3"
            ]
          },
          {
            q: "It is raining and you have no umbrella.\n\u4E0B\u96E8\u4E86\uFF0C\u4F60\u6CA1\u5E26\u4F1E\u3002",
            options: [
              "Yellow line\n\u9EC4\u7EBF",
              "Behind the bank\n\u94F6\u884C\u540E\u9762",
              "Under the tree\n\u6811\u4E0B",
              "In front of the gate\n\u4EBA\u5BB6\u95E8\u53E3"
            ]
          },
          {
            q: "You left the hazard lights on, so it is legal. Right?\n\u4F60\u5F00\u4E86\u53CC\u95EA\u706F\uFF0C\u6240\u4EE5\u5408\u6CD5\uFF0C\u5BF9\u5427\uFF1F",
            options: [
              "Yellow line\n\u9EC4\u7EBF",
              "Behind the bank\n\u94F6\u884C\u540E\u9762",
              "Under the tree\n\u6811\u4E0B",
              "In front of the gate\n\u4EBA\u5BB6\u95E8\u53E3"
            ]
          },
          {
            q: "The officer is having teh tarik. Maybe.\n\u6267\u6CD5\u4EBA\u5458\u5728\u559D\u62C9\u8336\uFF0C\u53EF\u80FD\u5427\u3002",
            options: [
              "Yellow line\n\u9EC4\u7EBF",
              "Behind the bank\n\u94F6\u884C\u540E\u9762",
              "Under the tree\n\u6811\u4E0B",
              "In front of the gate\n\u4EBA\u5BB6\u95E8\u53E3"
            ]
          },
          {
            q: "One last stop before home.\n\u56DE\u5BB6\u524D\u7684\u6700\u540E\u4E00\u7AD9\u3002",
            options: [
              "Yellow line\n\u9EC4\u7EBF",
              "Behind the bank\n\u94F6\u884C\u540E\u9762",
              "Under the tree\n\u6811\u4E0B",
              "In front of the gate\n\u4EBA\u5BB6\u95E8\u53E3"
            ]
          }
        ],
        taglineZh: "\u505C\u597D\u96EA\u6A47\uFF0C\u907F\u5F00\u6267\u6CD5\u4EBA\u5458",
        rulesZh: [
          "\u5728\u624B\u673A\u4E0A\u9009\u505C\u8F66\u4F4D",
          "\u6267\u6CD5\u4EBA\u5458\u4F1A\u53BB\u5176\u4E2D\u4E00\u4E2A",
          "\u88AB\u6284\u724C\u5C31\u6CA1\u6709\u5206"
        ],
        minutes: 2,
        ready: true,
        cat: "luck"
      },
      {
        id: "durian-drop",
        name: "Durian Christmas Tree",
        nameZh: "\u69B4\u83B2\u5723\u8BDE\u6811",
        type: "spot",
        icon: "\u{1F384}",
        tagline: "Someone hung real durians on the trees",
        rules: [
          "Pick a tree to stand under",
          "A durian falls from one of them",
          "Keep your head and you score"
        ],
        minPlayers: 2,
        tags: [
          "easy",
          "calm",
          "luck",
          "seated",
          "food",
          "local"
        ],
        options: {
          rounds: 5,
          seconds: 12,
          bad: 1
        },
        content: [
          {
            q: "It is very quiet in the orchard.\n\u679C\u56ED\u91CC\u5F88\u5B89\u9759\u3002",
            options: [
              "Tall tree\n\u9AD8\u7684\u6811",
              "Short tree\n\u77EE\u7684\u6811",
              "Old tree\n\u8001\u6811",
              "Tree with a dog\n\u6709\u72D7\u7684\u6811"
            ]
          },
          {
            q: "You smell something wonderful.\n\u4F60\u95FB\u5230\u5F88\u9999\u7684\u5473\u9053\u3002",
            options: [
              "Tall tree\n\u9AD8\u7684\u6811",
              "Short tree\n\u77EE\u7684\u6811",
              "Old tree\n\u8001\u6811",
              "Tree with a dog\n\u6709\u72D7\u7684\u6811"
            ]
          },
          {
            q: "A leaf falls. Only a leaf.\n\u6709\u53F6\u5B50\u6389\u4E0B\u6765\uFF0C\u53EA\u662F\u53F6\u5B50\u3002",
            options: [
              "Tall tree\n\u9AD8\u7684\u6811",
              "Short tree\n\u77EE\u7684\u6811",
              "Old tree\n\u8001\u6811",
              "Tree with a dog\n\u6709\u72D7\u7684\u6811"
            ]
          },
          {
            q: "The dog is looking up.\n\u72D7\u5728\u5F80\u4E0A\u770B\u3002",
            options: [
              "Tall tree\n\u9AD8\u7684\u6811",
              "Short tree\n\u77EE\u7684\u6811",
              "Old tree\n\u8001\u6811",
              "Tree with a dog\n\u6709\u72D7\u7684\u6811"
            ]
          },
          {
            q: "Uncle is wearing a helmet. Why?\n\u5B89\u54E5\u6234\u7740\u5934\u76D4\u3002\u4E3A\u4EC0\u4E48\uFF1F",
            options: [
              "Tall tree\n\u9AD8\u7684\u6811",
              "Short tree\n\u77EE\u7684\u6811",
              "Old tree\n\u8001\u6811",
              "Tree with a dog\n\u6709\u72D7\u7684\u6811"
            ]
          },
          {
            q: "The wind has started.\n\u8D77\u98CE\u4E86\u3002",
            options: [
              "Tall tree\n\u9AD8\u7684\u6811",
              "Short tree\n\u77EE\u7684\u6811",
              "Old tree\n\u8001\u6811",
              "Tree with a dog\n\u6709\u72D7\u7684\u6811"
            ]
          },
          {
            q: "You heard a crack.\n\u4F60\u542C\u5230\u5494\u4E00\u58F0\u3002",
            options: [
              "Tall tree\n\u9AD8\u7684\u6811",
              "Short tree\n\u77EE\u7684\u6811",
              "Old tree\n\u8001\u6811",
              "Tree with a dog\n\u6709\u72D7\u7684\u6811"
            ]
          },
          {
            q: "A monkey is laughing at you.\n\u6709\u53EA\u7334\u5B50\u5728\u7B11\u4F60\u3002",
            options: [
              "Tall tree\n\u9AD8\u7684\u6811",
              "Short tree\n\u77EE\u7684\u6811",
              "Old tree\n\u8001\u6811",
              "Tree with a dog\n\u6709\u72D7\u7684\u6811"
            ]
          },
          {
            q: "The best ones drop at night.\n\u6700\u597D\u7684\u69B4\u83B2\u90FD\u5728\u665A\u4E0A\u6389\u3002",
            options: [
              "Tall tree\n\u9AD8\u7684\u6811",
              "Short tree\n\u77EE\u7684\u6811",
              "Old tree\n\u8001\u6811",
              "Tree with a dog\n\u6709\u72D7\u7684\u6811"
            ]
          },
          {
            q: "Last chance for free durian.\n\u6700\u540E\u4E00\u6B21\u514D\u8D39\u69B4\u83B2\u7684\u673A\u4F1A\u3002",
            options: [
              "Tall tree\n\u9AD8\u7684\u6811",
              "Short tree\n\u77EE\u7684\u6811",
              "Old tree\n\u8001\u6811",
              "Tree with a dog\n\u6709\u72D7\u7684\u6811"
            ]
          }
        ],
        taglineZh: "\u6709\u4EBA\u628A\u771F\u69B4\u83B2\u6302\u5728\u6811\u4E0A",
        rulesZh: [
          "\u9009\u4E00\u68F5\u6811\u7AD9\u5728\u4E0B\u9762",
          "\u5176\u4E2D\u4E00\u68F5\u4F1A\u6389\u69B4\u83B2",
          "\u5934\u6CA1\u4E8B\u5C31\u5F97\u5206"
        ],
        minutes: 2,
        ready: true,
        cat: "luck"
      },
      {
        id: "hide-from-auntie",
        name: "Hide from Auntie",
        nameZh: "\u8EB2\u5B89\u5A23",
        type: "spot",
        icon: "\u{1F648}",
        tagline: "She came for Christmas and your love life",
        rules: [
          "Pick a hiding place on your phone",
          "Auntie checks two of them",
          "Stay hidden to score"
        ],
        minPlayers: 2,
        tags: [
          "easy",
          "crazy",
          "luck",
          "seated",
          "family"
        ],
        options: {
          rounds: 5,
          seconds: 12,
          bad: 2
        },
        content: [
          {
            q: "Auntie has arrived and she has questions.\n\u5B89\u5A23\u6765\u4E86\uFF0C\u5979\u6709\u5F88\u591A\u95EE\u9898\u3002",
            options: [
              "Kitchen\n\u53A8\u623F",
              "Toilet\n\u5395\u6240",
              "Behind the tree\n\u6811\u540E\u9762",
              "Kids' table\n\u5C0F\u5B69\u90A3\u684C"
            ]
          },
          {
            q: "She is asking who is still single.\n\u5979\u5728\u95EE\u8C01\u8FD8\u5355\u8EAB\u3002",
            options: [
              "Kitchen\n\u53A8\u623F",
              "Toilet\n\u5395\u6240",
              "Behind the tree\n\u6811\u540E\u9762",
              "Kids' table\n\u5C0F\u5B69\u90A3\u684C"
            ]
          },
          {
            q: "She has brought a photo of someone's son.\n\u5979\u5E26\u4E86\u522B\u4EBA\u513F\u5B50\u7684\u7167\u7247\u3002",
            options: [
              "Kitchen\n\u53A8\u623F",
              "Toilet\n\u5395\u6240",
              "Behind the tree\n\u6811\u540E\u9762",
              "Kids' table\n\u5C0F\u5B69\u90A3\u684C"
            ]
          },
          {
            q: "She has brought a photo of someone's daughter.\n\u5979\u5E26\u4E86\u522B\u4EBA\u5973\u513F\u7684\u7167\u7247\u3002",
            options: [
              "Kitchen\n\u53A8\u623F",
              "Toilet\n\u5395\u6240",
              "Behind the tree\n\u6811\u540E\u9762",
              "Kids' table\n\u5C0F\u5B69\u90A3\u684C"
            ]
          },
          {
            q: "She heard you got a new job.\n\u5979\u542C\u8BF4\u4F60\u6362\u65B0\u5DE5\u4F5C\u4E86\u3002",
            options: [
              "Kitchen\n\u53A8\u623F",
              "Toilet\n\u5395\u6240",
              "Behind the tree\n\u6811\u540E\u9762",
              "Kids' table\n\u5C0F\u5B69\u90A3\u684C"
            ]
          },
          {
            q: "She is looking for someone to fix her phone.\n\u5979\u5728\u627E\u4EBA\u5E2E\u5979\u4FEE\u624B\u673A\u3002",
            options: [
              "Kitchen\n\u53A8\u623F",
              "Toilet\n\u5395\u6240",
              "Behind the tree\n\u6811\u540E\u9762",
              "Kids' table\n\u5C0F\u5B69\u90A3\u684C"
            ]
          },
          {
            q: "She wants a karaoke partner.\n\u5979\u8981\u627E\u4EBA\u966A\u5979\u5531K\u3002",
            options: [
              "Kitchen\n\u53A8\u623F",
              "Toilet\n\u5395\u6240",
              "Behind the tree\n\u6811\u540E\u9762",
              "Kids' table\n\u5C0F\u5B69\u90A3\u684C"
            ]
          },
          {
            q: "She has leftovers for you. Many.\n\u5979\u6709\u5269\u83DC\u7ED9\u4F60\uFF0C\u5F88\u591A\u3002",
            options: [
              "Kitchen\n\u53A8\u623F",
              "Toilet\n\u5395\u6240",
              "Behind the tree\n\u6811\u540E\u9762",
              "Kids' table\n\u5C0F\u5B69\u90A3\u684C"
            ]
          },
          {
            q: "She is saying goodbye. It will take an hour.\n\u5979\u5728\u8BF4\u518D\u89C1\uFF0C\u8FD8\u8981\u4E00\u5C0F\u65F6\u3002",
            options: [
              "Kitchen\n\u53A8\u623F",
              "Toilet\n\u5395\u6240",
              "Behind the tree\n\u6811\u540E\u9762",
              "Kids' table\n\u5C0F\u5B69\u90A3\u684C"
            ]
          },
          {
            q: "She came back for her container.\n\u5979\u56DE\u6765\u62FF\u5979\u7684\u4FDD\u9C9C\u76D2\u3002",
            options: [
              "Kitchen\n\u53A8\u623F",
              "Toilet\n\u5395\u6240",
              "Behind the tree\n\u6811\u540E\u9762",
              "Kids' table\n\u5C0F\u5B69\u90A3\u684C"
            ]
          }
        ],
        taglineZh: "\u5979\u6765\u8FC7\u5723\u8BDE\uFF0C\u4E5F\u6765\u95EE\u4F60\u7684\u611F\u60C5",
        rulesZh: [
          "\u5728\u624B\u673A\u4E0A\u9009\u8EB2\u7684\u5730\u65B9",
          "\u5B89\u5A23\u4F1A\u68C0\u67E5\u4E24\u4E2A\u5730\u65B9",
          "\u6CA1\u88AB\u627E\u5230\u5C31\u5F97\u5206"
        ],
        minutes: 2,
        ready: true,
        cat: "luck"
      },
      {
        id: "hot-curry-puff",
        name: "Hot Curry Puff",
        nameZh: "\u70EB\u624B\u5496\u55B1\u89D2",
        type: "hot",
        icon: "\u{1F95F}",
        tagline: "Santa's elves just fried it, do not hold",
        rules: [
          "A hot curry puff lands on your phone",
          "Throw it on at once",
          "It burns fast; do not be holding it"
        ],
        minPlayers: 3,
        tags: [
          "competitive",
          "seated",
          "food"
        ],
        options: {
          rounds: 6,
          item: "\u{1F95F}",
          min: 4,
          max: 9
        },
        content: [],
        taglineZh: "\u7CBE\u7075\u521A\u70B8\u597D\u7684\uFF0C\u522B\u62FF\u592A\u4E45",
        rulesZh: [
          "\u70EB\u624B\u7684\u5496\u55B1\u89D2\u8DF3\u5230\u4F60\u624B\u673A",
          "\u9A6C\u4E0A\u4E22\u7ED9\u522B\u4EBA",
          "\u5F88\u5FEB\u5C31\u70EB\u5230\uFF0C\u522B\u7559\u5728\u624B\u4E0A"
        ],
        minutes: 2,
        ready: true,
        cat: "race"
      },
      {
        id: "name-a-food",
        name: "Turkey Hot Potato",
        nameZh: "\u4F20\u706B\u9E21\u8BF4\u83DC\u540D",
        type: "hot",
        icon: "\u{1F357}",
        tagline: "Name a food, throw the turkey",
        rules: [
          "The drumstick lands on your phone",
          "Shout a Malaysian food, then pass it",
          "No repeats! Do not hold it at the bang"
        ],
        minPlayers: 3,
        tags: [
          "easy",
          "talking",
          "seated",
          "food"
        ],
        options: {
          rounds: 4,
          item: "\u{1F357}",
          min: 15,
          max: 30
        },
        content: [],
        taglineZh: "\u8BF4\u4E00\u9053\u83DC\uFF0C\u4E22\u51FA\u706B\u9E21",
        rulesZh: [
          "\u9E21\u817F\u8DF3\u5230\u4F60\u7684\u624B\u673A",
          "\u558A\u4E00\u9053\u5927\u9A6C\u7F8E\u98DF\uFF0C\u518D\u4F20\u51FA\u53BB",
          "\u4E0D\u80FD\u91CD\u590D\uFF01\u7206\u7684\u65F6\u5019\u522B\u62FF\u7740"
        ],
        minutes: 3,
        ready: true,
        cat: "talk"
      },
      {
        id: "forbidden-seven",
        name: "Ho Ho Seven",
        nameZh: "\u5475\u5475\u6570\u4E03",
        type: "room",
        icon: "7\uFE0F\u20E3",
        tagline: "Do not say seven. Say Ho Ho Ho",
        rules: [
          "Count up around the circle",
          "For any 7 or multiple of 7, say Ho Ho Ho",
          "Say the number by mistake and you are out"
        ],
        minPlayers: 4,
        tags: [
          "competitive",
          "talking",
          "seated"
        ],
        options: {
          rounds: 1,
          seconds: 150,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        note: "1, 2, 3, 4, 5, 6, Ho Ho Ho, 8 ... 14, 17, 21, 27 and 28 are all Ho Ho Ho. Go faster every round.",
        taglineZh: "\u4E0D\u80FD\u8BF4\u4E03\uFF0C\u8981\u8BF4 Ho Ho Ho",
        rulesZh: [
          "\u56F4\u6210\u4E00\u5708\u8F6E\u6D41\u6570\u6570",
          "\u9047\u5230 7 \u6216 7 \u7684\u500D\u6570\u5C31\u558A Ho Ho Ho",
          "\u4E0D\u5C0F\u5FC3\u8BF4\u51FA\u6570\u5B57\u5C31\u51FA\u5C40"
        ],
        minutes: 3,
        ready: true,
        cat: "talk"
      },
      {
        id: "three-gardens",
        name: "Santa's Three Gardens",
        nameZh: "\u5723\u8BDE\u901B\u4E09\u56ED",
        type: "room",
        icon: "\u{1F333}",
        tagline: "Santa's workshop, zoo, or pasar malam?",
        rules: [
          "The caller names a place",
          "Take turns naming one thing you find there",
          "Repeat or freeze and you are out"
        ],
        minPlayers: 4,
        tags: [
          "easy",
          "talking",
          "seated",
          "local",
          "childhood"
        ],
        options: {
          rounds: 1,
          seconds: 150,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        note: "Classic chant: \u661F\u671F\u5929,\u901B\u4E09\u56ED. Traditional three: fruit garden, vegetable garden, zoo. Extra places: pasar malam, dim sum shop, Santa's workshop, the mall, Grandma's kitchen.",
        taglineZh: "\u5723\u8BDE\u5DE5\u5382\u3001\u52A8\u7269\u56ED\u8FD8\u662F\u591C\u5E02\uFF1F",
        rulesZh: [
          "\u4E3B\u6301\u4EBA\u8BF4\u4E00\u4E2A\u5730\u65B9",
          "\u8F6E\u6D41\u8BF4\u4E00\u6837\u90A3\u91CC\u6709\u7684\u4E1C\u897F",
          "\u91CD\u590D\u6216\u63A5\u4E0D\u4E0A\u5C31\u51FA\u5C40"
        ],
        minutes: 3,
        ready: true,
        cat: "talk"
      },
      {
        id: "one-two-jus",
        name: "Christmas One Two Jus",
        nameZh: "\u5723\u8BDE\u526A\u5200\u77F3\u5934\u5E03",
        type: "room",
        icon: "\u270C\uFE0F",
        tagline: "Losers become your cheering reindeer",
        rules: [
          "Pair up and play one two jus",
          "Losers cheer behind the winner",
          "Two big cheering lines meet in the final"
        ],
        minPlayers: 4,
        tags: [
          "competitive",
          "active",
          "local",
          "childhood",
          "animals"
        ],
        options: {
          rounds: 1,
          seconds: 120,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        taglineZh: "\u8F93\u7684\u4EBA\u53D8\u6210\u4F60\u7684\u5566\u5566\u961F\u9A6F\u9E7F",
        rulesZh: [
          "\u4E24\u4EBA\u4E00\u7EC4\u731C\u62F3",
          "\u8F93\u7684\u4EBA\u6392\u5728\u8D62\u5BB6\u540E\u9762\u52A0\u6CB9",
          "\u6700\u540E\u4E24\u6761\u957F\u9F99\u51B3\u8D5B"
        ],
        minutes: 3,
        ready: true,
        cat: "move"
      },
      {
        id: "pepsi-cola",
        name: "Elf Stomp Pepsi Cola",
        nameZh: "\u7CBE\u7075\u8E29\u811A\u5927\u6218",
        type: "room",
        icon: "\u{1F964}",
        tagline: "The recess game, now in Christmas socks",
        rules: [
          "Stand in a circle, chant, jump back",
          "Take turns: one jump to step on a foot",
          "Stepped on? You are out"
        ],
        minPlayers: 3,
        tags: [
          "competitive",
          "active",
          "food",
          "childhood",
          "local"
        ],
        options: {
          rounds: 1,
          seconds: 150,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        note: "Shoes off or soft shoes, and clear the floor first.",
        taglineZh: "\u4E0B\u8BFE\u73A9\u7684\u6E38\u620F\uFF0C\u8FD9\u6B21\u7A7F\u5723\u8BDE\u889C",
        rulesZh: [
          "\u56F4\u6210\u5708\uFF0C\u558A\u53E3\u53F7\uFF0C\u5F80\u540E\u8DF3",
          "\u8F6E\u6D41\u8DF3\u4E00\u6B65\uFF0C\u8E29\u522B\u4EBA\u7684\u811A",
          "\u88AB\u8E29\u5230\u5C31\u51FA\u5C40"
        ],
        minutes: 3,
        ready: true,
        cat: "move"
      },
      {
        id: "chopstick-relay",
        name: "Chopstick Snowball Relay",
        nameZh: "\u7B77\u5B50\u5939\u96EA\u7403",
        type: "room",
        icon: "\u{1F962}",
        tagline: "Cotton snowballs first, dignity later",
        rules: [
          "Use chopsticks to move cotton snowballs",
          "One bowl to the other, then tag a friend",
          "Most moved in the time wins"
        ],
        minPlayers: 4,
        tags: [
          "competitive",
          "teams",
          "active"
        ],
        options: {
          rounds: 1,
          seconds: 120,
          judge: "host",
          needs: [
            "Chopsticks\n\u7B77\u5B50",
            "2 bowls per team\n\u6BCF\u961F 2 \u4E2A\u7897",
            "Cotton balls\n\u68C9\u82B1\u7403"
          ],
          performer: false
        },
        content: [],
        taglineZh: "\u5148\u5939\u96EA\u7403\uFF0C\u9762\u5B50\u7B49\u4E00\u4E0B\u518D\u8BF4",
        rulesZh: [
          "\u7528\u7B77\u5B50\u5939\u68C9\u82B1\u96EA\u7403",
          "\u4ECE\u4E00\u4E2A\u7897\u5939\u5230\u53E6\u4E00\u4E2A\uFF0C\u518D\u6362\u4EBA",
          "\u65F6\u95F4\u5185\u5939\u6700\u591A\u7684\u8D62"
        ],
        minutes: 3,
        ready: true,
        cat: "move"
      },
      {
        id: "orange-chin-pass",
        name: "Christmas Orange Chin Pass",
        nameZh: "\u4E0B\u5DF4\u4F20\u5723\u8BDE\u67D1",
        type: "room",
        icon: "\u{1F34A}",
        tagline: "No hands, just chins",
        rules: [
          "Stand in a line, orange under your chin",
          "Pass it down the line, no hands",
          "Drop it and start again; first team wins"
        ],
        minPlayers: 6,
        tags: [
          "crazy",
          "teams",
          "active",
          "food"
        ],
        options: {
          rounds: 1,
          seconds: 120,
          judge: "host",
          needs: [
            "1 mandarin orange per team\n\u6BCF\u961F 1 \u4E2A\u67D1"
          ],
          performer: false
        },
        content: [],
        taglineZh: "\u4E0D\u80FD\u7528\u624B\uFF0C\u53EA\u80FD\u7528\u4E0B\u5DF4",
        rulesZh: [
          "\u6392\u6210\u4E00\u6392\uFF0C\u67D1\u5939\u5728\u4E0B\u5DF4",
          "\u4E00\u4E2A\u4F20\u4E00\u4E2A\uFF0C\u4E0D\u80FD\u7528\u624B",
          "\u6389\u4E86\u91CD\u6765\uFF0C\u6700\u5148\u4F20\u5B8C\u7684\u961F\u8D62"
        ],
        minutes: 3,
        ready: true,
        cat: "move"
      },
      {
        id: "batu-seremban",
        name: "Jingle Batu Seremban",
        nameZh: "\u5723\u8BDE\u629B\u77F3\u5B50",
        type: "room",
        icon: "\u26AA",
        tagline: "Can your hands still remember?",
        rules: [
          "Throw one up, grab from the floor, catch",
          "Pick one, then two, then more",
          "Longest without dropping wins"
        ],
        minPlayers: 2,
        tags: [
          "easy",
          "local",
          "childhood"
        ],
        options: {
          rounds: 1,
          seconds: 120,
          judge: "host",
          needs: [
            "5 small stones, bean bags or wrapped sweets\n5 \u7C92\u5C0F\u77F3\u5934\u3001\u5C0F\u6C99\u5305\u6216\u7CD6\u679C"
          ],
          performer: false
        },
        content: [],
        taglineZh: "\u4F60\u7684\u624B\u8FD8\u8BB0\u5F97\u600E\u4E48\u73A9\u5417\uFF1F",
        rulesZh: [
          "\u629B\u4E00\u7C92\uFF0C\u6293\u5730\u4E0A\u7684\uFF0C\u518D\u63A5\u4F4F",
          "\u5148\u6293\u4E00\u7C92\uFF0C\u518D\u4E24\u7C92\uFF0C\u8D8A\u6765\u8D8A\u591A",
          "\u6491\u6700\u4E45\u6CA1\u6389\u7684\u8D62"
        ],
        minutes: 3,
        ready: true,
        cat: "skill"
      },
      {
        id: "tongue-twister",
        name: "Santa's Tongue Twister",
        nameZh: "\u5723\u8BDE\u7ED5\u53E3\u4EE4",
        type: "room",
        icon: "\u{1F445}",
        tagline: "Say it fast, say it wrong, everybody happy",
        rules: [
          "One person's phone shows a twister",
          "Say it three times, fast",
          "The host picks who did it best"
        ],
        minPlayers: 2,
        tags: [
          "crazy",
          "funny",
          "talking",
          "seated",
          "childhood"
        ],
        options: {
          rounds: 5,
          seconds: 30,
          judge: "host",
          needs: [],
          performer: true
        },
        content: [
          "\u56DB\u662F\u56DB\uFF0C\u5341\u662F\u5341\uFF0C\u5341\u56DB\u662F\u5341\u56DB\uFF0C\u56DB\u5341\u662F\u56DB\u5341 (s\xEC sh\xEC s\xEC, sh\xED sh\xEC sh\xED)",
          "\u5403\u8461\u8404\u4E0D\u5410\u8461\u8404\u76AE (ch\u012B p\xFA tao b\xF9 t\u01D4 p\xFA tao p\xED)",
          "\u5165\u5B9E\u9A8C\u5BA4\u63FF\u7D27\u6025\u63A3 (Cantonese)",
          "She sells satay sticks beside the sea",
          "Red lorry, yellow lorry",
          "Santa's sleigh slides on slippery sambal",
          "Six thick sticks of sticky satay",
          "\u7EA2\u51E4\u51F0\uFF0C\u7C89\u51E4\u51F0\uFF0C\u7C89\u7EA2\u51E4\u51F0 (h\xF3ng f\xE8ng hu\xE1ng)",
          "Uncle's kopi, copper kopi cup",
          "Fresh fried fish balls, five for five"
        ],
        taglineZh: "\u8BF4\u5F97\u5FEB\uFF0C\u8BF4\u5F97\u9519\uFF0C\u5927\u5BB6\u90FD\u5F00\u5FC3",
        rulesZh: [
          "\u4E00\u4E2A\u4EBA\u7684\u624B\u673A\u4F1A\u663E\u793A\u7ED5\u53E3\u4EE4",
          "\u5FEB\u901F\u8BF4\u4E09\u6B21",
          "\u4E3B\u6301\u4EBA\u9009\u8BF4\u5F97\u6700\u597D\u7684"
        ],
        minutes: 5,
        ready: true,
        cat: "talk"
      },
      {
        id: "broken-telephone",
        name: "Santa's Broken Telephone",
        nameZh: "\u5723\u8BDE\u4F20\u8BDD\u6E38\u620F",
        type: "room",
        icon: "\u260E\uFE0F",
        tagline: "Starts as gossip, ends as nonsense",
        rules: [
          "Make two lines; the first reads a sentence",
          "Whisper it down the line, once only",
          "Closest at the end wins"
        ],
        minPlayers: 8,
        tags: [
          "crazy",
          "funny",
          "teams",
          "talking",
          "seated",
          "childhood"
        ],
        options: {
          rounds: 2,
          seconds: 120,
          judge: "host",
          needs: [],
          performer: true
        },
        content: [
          "Auntie May's cat ate the turkey, so tonight we are having bak kut teh\n\u963FMay\u5B89\u5A23\u7684\u732B\u5403\u4E86\u706B\u9E21\uFF0C\u6240\u4EE5\u4ECA\u665A\u5403\u8089\u9AA8\u8336",
          "Santa parked at the wrong gate and Uncle Lim wants a new flower pot\n\u5723\u8BDE\u8001\u4EBA\u505C\u9519\u95E8\u53E3\uFF0C\u6797\u5B89\u54E5\u8981\u4ED6\u8D54\u4E00\u4E2A\u82B1\u76C6",
          "Buy six kopi peng, two less sugar, one no ice, and do not tell Mum\n\u4E70\u516D\u676F\u51B0\u5496\u5561\uFF0C\u4E24\u676F\u5C11\u7CD6\uFF0C\u4E00\u676F\u8D70\u51B0\uFF0C\u4E0D\u8981\u544A\u8BC9\u5988\u5988",
          "Rudolph got a saman in Bangsar because his nose was too bright\n\u9C81\u9053\u592B\u5728\u5B5F\u6C99\u88AB\u6284\u724C\uFF0C\u56E0\u4E3A\u9F3B\u5B50\u592A\u4EAE"
        ],
        note: "Performer mode shows the sentence to one person. Read the final version aloud next to the original.",
        taglineZh: "\u5F00\u5934\u662F\u516B\u5366\uFF0C\u7ED3\u5C3E\u662F\u5E9F\u8BDD",
        rulesZh: [
          "\u5206\u4E24\u6392\uFF0C\u7B2C\u4E00\u4E2A\u4EBA\u770B\u53E5\u5B50",
          "\u5C0F\u58F0\u4F20\u4E0B\u53BB\uFF0C\u53EA\u80FD\u8BF4\u4E00\u6B21",
          "\u6700\u540E\u6700\u63A5\u8FD1\u539F\u53E5\u7684\u8D62"
        ],
        minutes: 5,
        ready: true,
        cat: "talk"
      },
      {
        id: "lion-dance-freeze",
        name: "Jingle Lion Freeze",
        nameZh: "\u5723\u8BDE\u821E\u72EE\u5B9A\u683C",
        type: "room",
        icon: "\u{1F941}",
        tagline: "Dance with the drum, freeze with the drum",
        rules: [
          "Dance like a lion while the drum plays",
          "Freeze the moment it stops",
          "Anyone still moving is out"
        ],
        minPlayers: 3,
        tags: [
          "easy",
          "music",
          "active",
          "local",
          "animals",
          "shows"
        ],
        options: {
          rounds: 1,
          seconds: 120,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        note: "The TV should play a drum beat and stop it at random moments every 6 to 15 seconds.",
        taglineZh: "\u8DDF\u7740\u9F13\u58F0\u8DF3\uFF0C\u8DDF\u7740\u9F13\u58F0\u505C",
        rulesZh: [
          "\u9F13\u58F0\u54CD\u5C31\u50CF\u72EE\u5B50\u4E00\u6837\u8DF3",
          "\u9F13\u58F0\u4E00\u505C\u5C31\u522B\u52A8",
          "\u8FD8\u5728\u52A8\u7684\u4EBA\u51FA\u5C40"
        ],
        minutes: 3,
        ready: true,
        cat: "music"
      },
      {
        id: "santa-says",
        name: "Boss Santa Says",
        nameZh: "\u5723\u8BDE\u8001\u677F\u8BF4",
        type: "room",
        icon: "\u{1F9D1}\u200D\u{1F4BC}",
        tagline: "Only if the boss says so",
        rules: [
          "The host gives orders",
          "Obey only if it starts with Boss says",
          "Get caught and you sit down"
        ],
        minPlayers: 3,
        tags: [
          "easy",
          "active",
          "childhood"
        ],
        options: {
          rounds: 1,
          seconds: 120,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        note: "Ideas: Boss says fan the satay; pull teh tarik; Boss says pose like Santa; work overtime (nobody moves).",
        taglineZh: "\u8001\u677F\u8BF4\u4E86\u624D\u7B97",
        rulesZh: [
          "\u4E3B\u6301\u4EBA\u4E0B\u6307\u4EE4",
          "\u6709\u201C\u8001\u677F\u8BF4\u201D\u624D\u53EF\u4EE5\u505A",
          "\u505A\u9519\u5C31\u5750\u4E0B"
        ],
        minutes: 3,
        ready: true,
        cat: "move"
      },
      {
        id: "zodiac-line-up",
        name: "Pull the Sleigh in Zodiac Order",
        nameZh: "\u751F\u8096\u62C9\u96EA\u6A47",
        type: "room",
        icon: "\u{1F409}",
        tagline: "Line up by animal, no talking",
        rules: [
          "Line up in zodiac order, Rat to Pig",
          "No talking; act out your animal",
          "Everyone in the right place scores"
        ],
        minPlayers: 5,
        tags: [
          "teams",
          "active",
          "animals",
          "local"
        ],
        options: {
          rounds: 1,
          seconds: 120,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        note: "Order: Rat, Ox, Tiger, Rabbit, Dragon, Snake, Horse, Goat, Monkey, Rooster, Dog, Pig. The TV shows it only at the end.",
        taglineZh: "\u6309\u751F\u8096\u6392\u961F\uFF0C\u4E0D\u80FD\u8BF4\u8BDD",
        rulesZh: [
          "\u6309\u751F\u8096\u4ECE\u9F20\u5230\u732A\u6392\u597D",
          "\u4E0D\u80FD\u8BF4\u8BDD\uFF0C\u7528\u52A8\u4F5C\u6F14\u4F60\u7684\u751F\u8096",
          "\u7AD9\u5BF9\u4F4D\u7F6E\u7684\u90FD\u5F97\u5206"
        ],
        minutes: 3,
        ready: true,
        cat: "move"
      },
      {
        id: "scavenger-dash",
        name: "Santa Forgot Something!",
        nameZh: "\u5723\u8BDE\u5BFB\u5B9D\u5FEB\u8DD1",
        type: "room",
        icon: "\u{1F3C3}",
        tagline: "First back with the thing wins",
        rules: [
          "The TV names something to find",
          "Bring it to the host",
          "First one back scores"
        ],
        minPlayers: 2,
        tags: [
          "easy",
          "active"
        ],
        options: {
          rounds: 5,
          seconds: 45,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        note: "Things to show: something red; a slipper that is not yours; a receipt; medicated oil or balm; a plastic bag inside a plastic bag; something gold; a RM5 note; something with a lucky 8; a reusable shopping bag; a packet of tissue.",
        taglineZh: "\u6700\u5FEB\u627E\u56DE\u6765\u7684\u8D62",
        rulesZh: [
          "\u7535\u89C6\u8BF4\u8981\u627E\u4EC0\u4E48",
          "\u62FF\u6765\u7ED9\u4E3B\u6301\u4EBA",
          "\u7B2C\u4E00\u4E2A\u56DE\u6765\u7684\u5F97\u5206"
        ],
        minutes: 6,
        ready: true,
        cat: "move"
      },
      {
        id: "dont-say-it",
        name: "Santa's Forbidden Word",
        nameZh: "\u4E0D\u80FD\u8BF4\u7684\u5723\u8BDE\u8BCD",
        type: "room",
        icon: "\u{1F64A}",
        tagline: "Describe it without the obvious words",
        rules: [
          "One person's phone shows a secret word",
          "Describe it without saying any part of it",
          "First to shout it scores, with the speaker"
        ],
        minPlayers: 4,
        tags: [
          "easy",
          "talking",
          "seated",
          "local"
        ],
        options: {
          rounds: 5,
          seconds: 45,
          judge: "host",
          needs: [],
          performer: true
        },
        content: [
          "durian\n\u69B4\u83B2",
          "lion dance\n\u821E\u72EE",
          "kopitiam\n\u8336\u5BA4",
          "ang pow\n\u7EA2\u5305",
          "traffic jam\n\u585E\u8F66",
          "steamboat\n\u706B\u9505",
          "mahjong\n\u9EBB\u5C06",
          "Santa Claus\n\u5723\u8BDE\u8001\u4EBA",
          "Genting\n\u4E91\u9876",
          "pasar malam\n\u591C\u5E02",
          "char kway teow\n\u7092\u7CBF\u6761",
          "slippers\n\u62D6\u978B",
          "reindeer\n\u9A6F\u9E7F",
          "bubble tea\n\u73CD\u73E0\u5976\u8336",
          "toll booth\n\u6536\u8D39\u7AD9",
          "Christmas tree\n\u5723\u8BDE\u6811",
          "dim sum\n\u70B9\u5FC3",
          "air-conditioner\n\u51B7\u6C14\u673A"
        ],
        taglineZh: "\u5F62\u5BB9\u5B83\uFF0C\u4F46\u4E0D\u80FD\u8BF4\u5173\u952E\u5B57",
        rulesZh: [
          "\u4E00\u4E2A\u4EBA\u7684\u624B\u673A\u4F1A\u663E\u793A\u79D8\u5BC6\u8BCD",
          "\u5F62\u5BB9\u5B83\uFF0C\u4E00\u4E2A\u5B57\u90FD\u4E0D\u80FD\u8BF4\u4E2D",
          "\u6700\u5148\u558A\u5BF9\u7684\u4EBA\u548C\u5F62\u5BB9\u7684\u4EBA\u90FD\u5F97\u5206"
        ],
        minutes: 6,
        ready: true,
        cat: "talk"
      },
      {
        id: "sound-effects",
        name: "Pasar Malam Silent Night",
        nameZh: "\u5E73\u5B89\u591C\u4E0D\u5E73\u5B89",
        type: "room",
        icon: "\u{1F50A}",
        tagline: "Sound effects only, the louder the better",
        rules: [
          "One person's phone shows a secret thing",
          "Make its sound, no words, no acting",
          "First to shout it scores, with the noise maker"
        ],
        minPlayers: 3,
        tags: [
          "crazy",
          "funny",
          "local"
        ],
        options: {
          rounds: 5,
          seconds: 30,
          judge: "host",
          needs: [],
          performer: true
        },
        content: [
          "a motorbike that will not start\n\u542F\u52A8\u4E0D\u4E86\u7684\u6469\u6258",
          "lion dance drums\n\u821E\u72EE\u9F13\u58F0",
          "a durian falling\n\u69B4\u83B2\u6389\u4E0B\u6765",
          "shuffling mahjong tiles\n\u6D17\u9EBB\u5C06",
          "a wok on high heat\n\u5927\u706B\u7092\u83DC",
          "an LRT door closing\n\u8F7B\u5FEB\u94C1\u5173\u95E8",
          "a mosquito near your ear\n\u8033\u8FB9\u7684\u868A\u5B50",
          "heavy rain on a zinc roof\n\u5927\u96E8\u6253\u5728\u950C\u677F\u5C4B\u9876",
          "sleigh bells\n\u96EA\u6A47\u94C3\u58F0",
          "Santa snoring\n\u5723\u8BDE\u8001\u4EBA\u6253\u547C",
          "the roti man's horn\n\u9762\u5305\u4F6C\u7684\u5587\u53ED",
          "firecrackers\n\u97AD\u70AE",
          "an old ceiling fan\n\u8001\u65E7\u7684\u540A\u6247",
          "slurping noodles\n\u5438\u9762\u6761"
        ],
        taglineZh: "\u53EA\u80FD\u7528\u58F0\u97F3\uFF0C\u8D8A\u5927\u58F0\u8D8A\u597D",
        rulesZh: [
          "\u4E00\u4E2A\u4EBA\u7684\u624B\u673A\u4F1A\u663E\u793A\u79D8\u5BC6\u4E1C\u897F",
          "\u6A21\u4EFF\u58F0\u97F3\uFF0C\u4E0D\u80FD\u8BF4\u8BDD\u6216\u505A\u52A8\u4F5C",
          "\u6700\u5148\u558A\u5BF9\u7684\u4EBA\u548C\u6A21\u4EFF\u7684\u4EBA\u90FD\u5F97\u5206"
        ],
        minutes: 5,
        ready: true,
        cat: "act"
      },
      {
        id: "poker-face-present",
        name: "Poker Face Present",
        nameZh: "\u6536\u5230\u70C2\u793C\u7269",
        type: "room",
        icon: "\u{1F62C}",
        tagline: "Love it. Honestly. You love it.",
        rules: [
          "One person's phone shows a terrible gift",
          "React as if you just opened it, no words",
          "First to guess the gift scores, with the actor"
        ],
        minPlayers: 4,
        tags: [
          "crazy",
          "funny",
          "gifts"
        ],
        options: {
          rounds: 4,
          seconds: 45,
          judge: "host",
          needs: [],
          performer: true
        },
        content: [
          "one slipper\n\u4E00\u53EA\u62D6\u978B",
          "a live crab\n\u4E00\u53EA\u6D3B\u8783\u87F9",
          "an expired voucher\n\u8FC7\u671F\u7684\u793C\u5238",
          "a framed photo of your boss\n\u8001\u677F\u7684\u7167\u7247\u8FDE\u76F8\u6846",
          "an alarm clock that screams\n\u4F1A\u5C16\u53EB\u7684\u95F9\u949F",
          "a half-eaten mooncake\n\u5403\u5269\u4E00\u534A\u7684\u6708\u997C",
          "a TNB bill\n\u7535\u8D39\u5355",
          "a used toothbrush\n\u7528\u8FC7\u7684\u7259\u5237",
          "a very ripe durian\n\u719F\u900F\u7684\u69B4\u83B2",
          "a cactus\n\u4ED9\u4EBA\u638C",
          "a singing fish\n\u4F1A\u5531\u6B4C\u7684\u9C7C",
          "the same hamper you gave last year\n\u4F60\u53BB\u5E74\u9001\u51FA\u7684\u90A3\u4E2A\u793C\u7BEE"
        ],
        taglineZh: "\u559C\u6B22\u3002\u771F\u7684\u3002\u5F88\u559C\u6B22\u3002",
        rulesZh: [
          "\u4E00\u4E2A\u4EBA\u7684\u624B\u673A\u4F1A\u663E\u793A\u70C2\u793C\u7269",
          "\u5047\u88C5\u521A\u62C6\u5F00\uFF0C\u4E0D\u80FD\u8BF4\u8BDD",
          "\u6700\u5148\u731C\u4E2D\u7684\u4EBA\u548C\u6F14\u7684\u4EBA\u90FD\u5F97\u5206"
        ],
        minutes: 5,
        ready: true,
        cat: "act"
      },
      {
        id: "cup-tower",
        name: "Cup Christmas Tree",
        nameZh: "\u53E0\u676F\u5723\u8BDE\u6811",
        type: "room",
        icon: "\u{1F964}",
        tagline: "Build it up, take it down",
        rules: [
          "Teams stack cups into a tree",
          "Then take it apart into one stack",
          "Fastest team wins"
        ],
        minPlayers: 4,
        tags: [
          "competitive",
          "teams"
        ],
        options: {
          rounds: 1,
          seconds: 120,
          judge: "host",
          needs: [
            "36 paper cups per team\n\u6BCF\u961F 36 \u4E2A\u7EB8\u676F"
          ],
          performer: false
        },
        content: [],
        taglineZh: "\u53E0\u4E0A\u53BB\uFF0C\u518D\u6536\u56DE\u6765",
        rulesZh: [
          "\u6BCF\u961F\u628A\u676F\u5B50\u53E0\u6210\u5723\u8BDE\u6811",
          "\u518D\u6536\u56DE\u6210\u4E00\u53E0",
          "\u6700\u5FEB\u7684\u961F\u8D62"
        ],
        minutes: 3,
        ready: true,
        cat: "skill"
      },
      {
        id: "biscuit-face",
        name: "Rudolph Biscuit Face",
        nameZh: "\u9C81\u9053\u592B\u989D\u5934\u997C\u5E72",
        type: "room",
        icon: "\u{1F36A}",
        tagline: "Forehead to mouth, no hands",
        rules: [
          "Put a biscuit on your forehead",
          "Move it to your mouth, no hands",
          "First to eat it wins"
        ],
        minPlayers: 2,
        tags: [
          "crazy",
          "food",
          "animals"
        ],
        options: {
          rounds: 1,
          seconds: 60,
          judge: "host",
          needs: [
            "Small biscuits or pineapple tarts\n\u5C0F\u997C\u5E72\u6216\u9EC4\u68A8\u631E"
          ],
          performer: false
        },
        content: [],
        taglineZh: "\u4ECE\u989D\u5934\u5230\u5634\u5DF4\uFF0C\u4E0D\u80FD\u7528\u624B",
        rulesZh: [
          "\u628A\u997C\u5E72\u653E\u5728\u989D\u5934\u4E0A",
          "\u79FB\u5230\u5634\u91CC\uFF0C\u4E0D\u80FD\u7528\u624B",
          "\u6700\u5148\u5403\u5230\u7684\u8D62"
        ],
        minutes: 2,
        ready: true,
        cat: "skill"
      },
      {
        id: "one-handed-wrap",
        name: "One-Handed Wrap",
        nameZh: "\u5355\u624B\u5305\u793C\u7269",
        type: "room",
        icon: "\u{1F380}",
        tagline: "Two people, one hand each",
        rules: [
          "Pair up, each uses one hand",
          "Wrap the box together",
          "Everyone votes for the neatest"
        ],
        minPlayers: 4,
        tags: [
          "teams",
          "gifts"
        ],
        options: {
          rounds: 1,
          seconds: 120,
          judge: "vote",
          needs: [
            "Boxes\n\u76D2\u5B50",
            "Wrapping paper\n\u5305\u88C5\u7EB8",
            "Tape\n\u80F6\u7EB8"
          ],
          performer: false
        },
        content: [],
        taglineZh: "\u4E24\u4E2A\u4EBA\uFF0C\u4E00\u4EBA\u4E00\u53EA\u624B",
        rulesZh: [
          "\u4E24\u4EBA\u4E00\u7EC4\uFF0C\u6BCF\u4EBA\u53EA\u80FD\u7528\u4E00\u53EA\u624B",
          "\u4E00\u8D77\u628A\u76D2\u5B50\u5305\u597D",
          "\u5927\u5BB6\u6295\u7968\u9009\u6700\u6574\u9F50\u7684"
        ],
        minutes: 3,
        ready: true,
        cat: "skill"
      },
      {
        id: "mystery-bag",
        name: "Santa's Mystery Sack",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u7684\u888B\u5B50",
        type: "room",
        icon: "\u{1FAF3}",
        tagline: "Feel it, name it, no peeking",
        rules: [
          "Feel what is inside the bag",
          "Name as many things as you can",
          "Most right wins"
        ],
        minPlayers: 2,
        tags: [
          "competitive"
        ],
        options: {
          rounds: 1,
          seconds: 90,
          judge: "host",
          needs: [
            "A cloth bag\n\u5E03\u888B",
            "8 small objects\n8 \u6837\u5C0F\u4E1C\u897F"
          ],
          performer: false
        },
        content: [],
        note: "Good objects: mahjong tile, ginger, chopstick rest, key, star anise, bauble, 50 sen coin, garlic.",
        taglineZh: "\u7528\u624B\u6478\uFF0C\u4E0D\u80FD\u5077\u770B",
        rulesZh: [
          "\u6478\u6478\u888B\u5B50\u91CC\u6709\u4EC0\u4E48",
          "\u8BF4\u51FA\u8D8A\u591A\u8D8A\u597D",
          "\u731C\u5BF9\u6700\u591A\u7684\u8D62"
        ],
        minutes: 2,
        ready: true,
        cat: "skill"
      },
      {
        id: "ktv-battle",
        name: "Christmas KTV Battle",
        nameZh: "\u5723\u8BDEK\u6B4C\u5927\u6218",
        type: "room",
        icon: "\u{1F399}\uFE0F",
        tagline: "Two groups, one winner, no mercy",
        rules: [
          "Split into two groups",
          "Each sings one song together, loudly",
          "Everyone votes for the winner"
        ],
        minPlayers: 6,
        tags: [
          "competitive",
          "easy",
          "crazy",
          "teams",
          "music",
          "shows"
        ],
        options: {
          rounds: 1,
          seconds: 90,
          judge: "vote",
          needs: [],
          performer: false
        },
        content: [],
        note: "One group can sing a Christmas song and the other a CNY song.",
        taglineZh: "\u4E24\u7EC4\u4EBA\uFF0C\u4E00\u4E2A\u51A0\u519B\uFF0C\u4E0D\u7559\u60C5\u9762",
        rulesZh: [
          "\u5206\u6210\u4E24\u7EC4",
          "\u6BCF\u7EC4\u5927\u58F0\u5408\u5531\u4E00\u9996\u6B4C",
          "\u5927\u5BB6\u6295\u7968\u9009\u8D62\u5BB6"
        ],
        minutes: 2,
        ready: true,
        cat: "music"
      },
      {
        id: "festive-catwalk",
        name: "Festive Catwalk",
        nameZh: "\u5723\u8BDE\u8D70\u79C0",
        type: "room",
        icon: "\u{1F576}\uFE0F",
        tagline: "Work with whatever you are wearing",
        rules: [
          "Strike your best festive pose",
          "Walk past the TV one by one",
          "Everyone votes for the best look"
        ],
        minPlayers: 3,
        tags: [
          "crazy",
          "funny"
        ],
        options: {
          rounds: 1,
          seconds: 120,
          judge: "vote",
          needs: [],
          performer: false
        },
        content: [],
        taglineZh: "\u8EAB\u4E0A\u7A7F\u4EC0\u4E48\u5C31\u79C0\u4EC0\u4E48",
        rulesZh: [
          "\u6446\u51FA\u6700\u6709\u5723\u8BDE\u5473\u7684\u59FF\u52BF",
          "\u4E00\u4E2A\u4E00\u4E2A\u8D70\u8FC7\u7535\u89C6\u524D",
          "\u5927\u5BB6\u6295\u7968\u9009\u6700\u4F73\u9020\u578B"
        ],
        minutes: 3,
        ready: true,
        cat: "act"
      },
      {
        id: "ho-ho-huat",
        name: "Ho Ho Huat!",
        nameZh: "\u5475\u5475\u53D1",
        type: "room",
        icon: "\u{1F4E2}",
        tagline: "Santa's laugh, our style",
        rules: [
          "Each player does one Ho Ho Huat!",
          "Be big, be strange, be brave",
          "Everyone votes for the best"
        ],
        minPlayers: 3,
        tags: [
          "crazy",
          "funny"
        ],
        options: {
          rounds: 1,
          seconds: 60,
          judge: "vote",
          needs: [],
          performer: false
        },
        content: [],
        taglineZh: "\u5723\u8BDE\u8001\u4EBA\u7684\u7B11\u58F0\uFF0C\u6211\u4EEC\u7684\u7248\u672C",
        rulesZh: [
          "\u6BCF\u4EBA\u558A\u4E00\u6B21 Ho Ho Huat!",
          "\u8981\u5927\u58F0\uFF0C\u8981\u5947\u602A\uFF0C\u8981\u52C7\u6562",
          "\u5927\u5BB6\u6295\u7968\u9009\u6700\u597D\u7684"
        ],
        minutes: 2,
        ready: true,
        cat: "act"
      },
      {
        id: "left-right-gift",
        name: "Left, Right, Gift",
        nameZh: "\u5DE6\u4F20\u53F3\u4F20",
        type: "room",
        icon: "\u{1F449}",
        tagline: "Listen carefully and keep passing",
        rules: [
          "Sit in a circle, some hold gifts",
          "Pass left or right when the story says so",
          "Whoever holds a gift at the end scores"
        ],
        minPlayers: 5,
        tags: [
          "easy",
          "calm",
          "luck",
          "seated",
          "gifts"
        ],
        options: {
          rounds: 1,
          seconds: 120,
          judge: "host",
          needs: [
            "3 or 4 wrapped gifts\n3 \u5230 4 \u4EFD\u5305\u597D\u7684\u793C\u7269"
          ],
          performer: false
        },
        content: [],
        note: "Story: Uncle Lim LEFT the house RIGHT after lunch to buy a Christmas gift. At the junction he turned LEFT, but the mall was on the RIGHT. All the parking was gone, so he LEFT the car RIGHT in front of a gate. Auntie called. RIGHT, she said, have you LEFT my shopping bag at home? It was RIGHT there on the table. He turned RIGHT around. When he got back, there was no food LEFT. Serve him RIGHT.",
        taglineZh: "\u4ED4\u7EC6\u542C\uFF0C\u4E0D\u505C\u4F20",
        rulesZh: [
          "\u56F4\u6210\u5708\u5750\uFF0C\u6709\u4E9B\u4EBA\u62FF\u793C\u7269",
          "\u542C\u5230\u5DE6\u5C31\u4F20\u5DE6\uFF0C\u542C\u5230\u53F3\u5C31\u4F20\u53F3",
          "\u6700\u540E\u62FF\u7740\u793C\u7269\u7684\u4EBA\u5F97\u5206"
        ],
        minutes: 3,
        ready: true,
        cat: "luck"
      },
      {
        id: "heads-or-tails",
        name: "Santa Flips a Coin",
        nameZh: "\u5723\u8BDE\u731C\u786C\u5E01",
        type: "room",
        icon: "\u{1F4B0}",
        tagline: "Flower or number, up or down",
        rules: [
          "Hands on head for flower, hips for number",
          "The TV flips a coin",
          "Wrong guessers sit down; last one wins"
        ],
        minPlayers: 3,
        tags: [
          "easy",
          "calm",
          "luck",
          "seated",
          "shows"
        ],
        options: {
          rounds: 1,
          seconds: 120,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        note: "The TV should flip a 50 sen coin on each host tap: flower (bunga raya) or number.",
        taglineZh: "\u82B1\u8FD8\u662F\u5B57",
        rulesZh: [
          "\u82B1\u5C31\u6478\u5934\uFF0C\u5B57\u5C31\u53C9\u8170",
          "\u7535\u89C6\u4F1A\u629B\u786C\u5E01",
          "\u731C\u9519\u5C31\u5750\u4E0B\uFF0C\u6700\u540E\u4E00\u4E2A\u8D62"
        ],
        minutes: 3,
        ready: true,
        cat: "luck"
      },
      {
        id: "pingpong-bounce",
        name: "Snowball Bounce",
        nameZh: "\u96EA\u7403\u5F39\u676F",
        type: "room",
        icon: "\u{1F3D3}",
        tagline: "One bounce, into the cup",
        rules: [
          "Bounce a ping-pong ball into a cup",
          "Everyone gets five tries",
          "Most balls in wins"
        ],
        minPlayers: 2,
        tags: [
          "competitive"
        ],
        options: {
          rounds: 1,
          seconds: 120,
          judge: "host",
          needs: [
            "Ping-pong balls\n\u4E52\u4E53\u7403",
            "Cups or bowls\n\u676F\u5B50\u6216\u7897"
          ],
          performer: false
        },
        content: [],
        taglineZh: "\u5F39\u4E00\u4E0B\uFF0C\u8FDB\u676F\u5B50",
        rulesZh: [
          "\u4E52\u4E53\u7403\u5F39\u4E00\u4E0B\u8FDB\u676F",
          "\u6BCF\u4EBA\u6709\u4E94\u6B21\u673A\u4F1A",
          "\u8FDB\u6700\u591A\u7684\u8D62"
        ],
        minutes: 3,
        ready: true,
        cat: "skill"
      },
      {
        id: "blind-portrait",
        name: "Santa on Your Head",
        nameZh: "\u5934\u9876\u753B\u5723\u8BDE\u8001\u4EBA",
        type: "room",
        icon: "\u{1F3A8}",
        tagline: "Draw him without seeing it",
        rules: [
          "Hold paper on top of your head",
          "Draw what the TV says, without looking",
          "Everyone votes for the best"
        ],
        minPlayers: 3,
        tags: [
          "crazy",
          "funny",
          "seated"
        ],
        options: {
          rounds: 1,
          seconds: 60,
          judge: "vote",
          needs: [
            "Paper or paper plates\n\u7EB8\u6216\u7EB8\u76D8",
            "Pens\n\u7B14"
          ],
          performer: false
        },
        content: [],
        note: "Show one line every 12 seconds: draw Santa's face; add a big beard; give him sunglasses; put a durian on his head; draw KLCC beside him.",
        taglineZh: "\u770B\u4E0D\u5230\u4E5F\u8981\u753B\u4ED6",
        rulesZh: [
          "\u628A\u7EB8\u653E\u5728\u5934\u9876",
          "\u542C\u7535\u89C6\u7684\u6307\u793A\u753B\uFF0C\u4E0D\u80FD\u770B",
          "\u5927\u5BB6\u6295\u7968\u9009\u6700\u597D\u7684"
        ],
        minutes: 2,
        ready: true,
        cat: "draw"
      },
      {
        id: "name-that-carol",
        name: "Name That Carol",
        nameZh: "\u542C\u6B4C\u731C\u66F2",
        type: "tune",
        icon: "\u{1F3B9}",
        tagline: "Buzz in before your KTV rival",
        rules: [
          "Listen to the tune from the TV",
          "Type the song as soon as you know it",
          "Fewer notes heard means more points"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "music",
          "seated",
          "shows"
        ],
        options: {
          rounds: 4,
          seconds: 30
        },
        content: [
          {
            tune: "E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:0.5 E4:4",
            hints: [],
            answers: [
              "jingle bells"
            ]
          },
          {
            tune: "C5:2 B4:1.5 A4:0.5 G4:3 F4:1 E4:2 D4:2 C4:3",
            hints: [],
            answers: [
              "joy to the world"
            ]
          },
          {
            tune: "G4:1.5 A4:0.5 G4:1 E4:3 G4:1.5 A4:0.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3",
            hints: [],
            answers: [
              "silent night"
            ]
          },
          {
            tune: "D4:1 G4:1 G4:0.5 A4:0.5 G4:0.5 F#4:0.5 E4:1 E4:1 E4:1 A4:1 A4:0.5 B4:0.5 A4:0.5 G4:0.5 F#4:1 D4:1",
            hints: [],
            answers: [
              "we wish you a merry christmas"
            ]
          },
          {
            tune: "G4:1.5 F4:0.5 E4:1 D4:1 C4:1 D4:1 E4:1 C4:1 D4:0.5 E4:0.5 F4:0.5 D4:0.5 E4:1.5 D4:0.5 C4:1 B3:1 C4:2",
            hints: [],
            answers: [
              "deck the halls"
            ]
          },
          {
            tune: "C4:1 F4:0.75 F4:0.25 F4:1.5 G4:0.5 A4:0.75 A4:0.25 A4:1.5 A4:0.5 G4:0.5 A4:0.5 Bb4:1 E4:1 G4:1 F4:1",
            hints: [],
            answers: [
              "o christmas tree",
              "oh christmas tree",
              "o tannenbaum"
            ]
          },
          {
            tune: "G4:1 G4:1 G4:1 A4:1 G4:1 G4:1 D4:2 E4:1 D4:1 E4:1 F#4:1 G4:2 G4:2",
            hints: [],
            answers: [
              "good king wenceslas"
            ]
          },
          {
            tune: "G4:1 G4:2 D4:1 G4:1 A4:2 D4:2 B4:1 A4:1 B4:1 C5:1 B4:2 A4:1",
            hints: [],
            answers: [
              "o come all ye faithful",
              "oh come all ye faithful",
              "adeste fideles"
            ]
          }
        ],
        note: "Guess type plus sound: the TV plays content.tune one note at a time with WebAudio. Notes are name+octave:beats, about 150 beats a minute. All tunes are out of copyright.",
        taglineZh: "\u6BD4\u4F60\u7684K\u6B4C\u5BF9\u624B\u66F4\u5FEB",
        rulesZh: [
          "\u542C\u7535\u89C6\u64AD\u7684\u65CB\u5F8B",
          "\u4E00\u542C\u51FA\u6765\u5C31\u8F93\u5165\u6B4C\u540D",
          "\u542C\u8D8A\u5C11\u97F3\u7B26\uFF0C\u5206\u6570\u8D8A\u9AD8"
        ],
        minutes: 4,
        ready: false,
        cat: "music"
      },
      {
        id: "harga-guess",
        name: "Guess the Christmas Harga",
        nameZh: "\u5723\u8BDE\u731C\u4EF7\u94B1",
        type: "known",
        icon: "\u{1F3F7}\uFE0F",
        tagline: "How much ah, Santa?",
        rules: [
          "Take turns to show one thing you bought",
          "The owner types the price in secret",
          "Closest guess without going over wins"
        ],
        minPlayers: 2,
        tags: [
          "easy",
          "calm",
          "seated",
          "money",
          "local"
        ],
        options: {
          rounds: 4,
          seconds: 25,
          noOver: true,
          unit: "RM"
        },
        content: [],
        note: "Number type with noOver, but the host types the item and its real price on the host screen just before each round. Good items: a gift, a kopi receipt, a durian, last week's grocery bill.",
        taglineZh: "\u5723\u8BDE\u8001\u4EBA\uFF0C\u8FD9\u4E2A\u591A\u5C11\u94B1\uFF1F",
        rulesZh: [
          "\u8F6E\u6D41\u62FF\u51FA\u4E00\u6837\u81EA\u5DF1\u4E70\u7684\u4E1C\u897F",
          "\u4E3B\u4EBA\u5077\u5077\u8F93\u5165\u4EF7\u94B1",
          "\u6700\u63A5\u8FD1\u53C8\u6CA1\u8D85\u8FC7\u7684\u8D62"
        ],
        minutes: 4,
        ready: false,
        cat: "quiz"
      },
      {
        id: "guess-the-jar",
        name: "Guess the Jar",
        nameZh: "\u731C\u7CD6\u679C",
        type: "known",
        icon: "\u{1F36C}",
        tagline: "How many White Rabbit sweets are in there?",
        rules: [
          "The host fills a jar and counts first",
          "Type how many sweets you think it holds",
          "Closest guess wins"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "seated"
        ],
        options: {
          rounds: 1,
          seconds: 60,
          by: "host",
          ask: "Show everyone the jar\n\u628A\u7F50\u5B50\u7ED9\u5927\u5BB6\u770B",
          secret: "How many are really inside?\n\u91CC\u9762\u5230\u5E95\u6709\u51E0\u7C92\uFF1F",
          guess: "How many sweets are in the jar?\n\u7F50\u5B50\u91CC\u6709\u51E0\u7C92\u7CD6\uFF1F",
          unit: "\u7C92"
        },
        content: [],
        note: "Number type where the host types the real answer. Guessing can stay open while people arrive. Needs: a jar of counted sweets.",
        taglineZh: "\u91CC\u9762\u6709\u51E0\u7C92\u5927\u767D\u5154\uFF1F",
        rulesZh: [
          "\u4E3B\u6301\u4EBA\u5148\u6570\u597D\u7CD6\u679C\u653E\u8FDB\u7F50\u5B50",
          "\u731C\u91CC\u9762\u6709\u51E0\u7C92\u7CD6",
          "\u731C\u5F97\u6700\u63A5\u8FD1\u7684\u8D62"
        ],
        minutes: 2,
        ready: false,
        cat: "skill"
      },
      {
        id: "read-the-room",
        name: "Santa Knows, Do You?",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u90FD\u77E5\u9053",
        type: "headcount",
        icon: "\u{1F64B}",
        tagline: "Secret answers, honest numbers",
        rules: [
          "Answer the yes or no question in secret",
          "Guess how many people said yes",
          "Closest guess wins"
        ],
        minPlayers: 4,
        tags: [
          "funny",
          "seated"
        ],
        options: {
          rounds: 5,
          seconds: 20
        },
        content: [
          {
            q: "Have you ever given away a gift you received?\n\u4F60\u6709\u6CA1\u6709\u628A\u6536\u5230\u7684\u793C\u7269\u8F6C\u9001\u522B\u4EBA\uFF1F"
          },
          {
            q: 'Have you said "on the way" while still at home?\n\u4F60\u6709\u6CA1\u6709\u8FD8\u5728\u5BB6\u5C31\u8BF4\u201C\u5728\u8DEF\u4E0A\u4E86\u201D\uFF1F'
          },
          {
            q: "Have you opened an ang pow in the toilet to check?\n\u4F60\u6709\u6CA1\u6709\u8EB2\u5728\u5395\u6240\u5077\u770B\u7EA2\u5305\uFF1F"
          },
          {
            q: "Have you kept a hotel towel, slipper or shampoo?\n\u4F60\u6709\u6CA1\u6709\u62FF\u8FC7\u9152\u5E97\u7684\u6BDB\u5DFE\u3001\u62D6\u978B\u6216\u6D17\u53D1\u6C34\uFF1F"
          },
          {
            q: "Have you pretended to answer the phone to avoid a relative?\n\u4F60\u6709\u6CA1\u6709\u5047\u88C5\u63A5\u7535\u8BDD\u6765\u907F\u5F00\u4EB2\u621A\uFF1F"
          },
          {
            q: "Have you gone to a buffet and skipped lunch first?\n\u4F60\u6709\u6CA1\u6709\u4E3A\u4E86\u81EA\u52A9\u9910\u800C\u4E0D\u5403\u5348\u9910\uFF1F"
          },
          {
            q: "Have you ever got a saman and not told anyone?\n\u4F60\u6709\u6CA1\u6709\u88AB\u6284\u724C\u5374\u6CA1\u544A\u8BC9\u522B\u4EBA\uFF1F"
          },
          {
            q: "Have you bought something at the sale and never used it?\n\u4F60\u6709\u6CA1\u6709\u5927\u51CF\u4EF7\u4E70\u4E86\u4E1C\u897F\u5374\u6CA1\u7528\u8FC7\uFF1F"
          },
          {
            q: "Have you sung alone in the car at a red light?\n\u4F60\u6709\u6CA1\u6709\u7EA2\u706F\u65F6\u4E00\u4E2A\u4EBA\u5728\u8F66\u91CC\u5531\u6B4C\uFF1F"
          },
          {
            q: "Have you been to Penang only to eat?\n\u4F60\u6709\u6CA1\u6709\u53BB\u69DF\u57CE\u53EA\u662F\u4E3A\u4E86\u5403\uFF1F"
          }
        ],
        note: "Two steps: a private yes/no from everyone, then a number guess. The answer is the count of yes. Show only the total, never who said what.",
        taglineZh: "\u79D8\u5BC6\u56DE\u7B54\uFF0C\u8BDA\u5B9E\u6570\u5B57",
        rulesZh: [
          "\u5077\u5077\u56DE\u7B54\u662F\u6216\u4E0D\u662F",
          "\u731C\u6709\u51E0\u4E2A\u4EBA\u7B54\u201C\u662F\u201D",
          "\u731C\u5F97\u6700\u63A5\u8FD1\u7684\u8D62"
        ],
        minutes: 5,
        ready: false,
        cat: "together"
      },
      {
        id: "stack-the-tiffin",
        name: "Stack the Presents",
        nameZh: "\u53E0\u793C\u7269",
        type: "stack",
        icon: "\u{1F381}",
        tagline: "One box at a time, steady ah",
        rules: [
          "A present slides across the top",
          "Tap your phone to drop it",
          "Tallest stack on the TV wins"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "seated",
          "gifts"
        ],
        options: {
          seconds: 45
        },
        content: [],
        note: "Each phone sends only a tap; the TV draws one small tower per player. Overhang is cut off. A miss ends that tower. 45 seconds.",
        taglineZh: "\u4E00\u4E2A\u4E00\u4E2A\u6765\uFF0C\u8981\u7A33",
        rulesZh: [
          "\u793C\u7269\u5728\u4E0A\u9762\u6ED1\u6765\u6ED1\u53BB",
          "\u70B9\u624B\u673A\u8BA9\u5B83\u6389\u4E0B",
          "\u7535\u89C6\u4E0A\u53E0\u6700\u9AD8\u7684\u8D62"
        ],
        minutes: 2,
        ready: false,
        cat: "skill"
      },
      {
        id: "one-line-wonder",
        name: "One-Line Wonder",
        nameZh: "\u4E00\u7B14\u753B",
        type: "draw",
        icon: "\u270F\uFE0F",
        tagline: "You may not lift your finger",
        rules: [
          "The artist gets a secret word",
          "Draw it in one single line",
          "Everyone else types guesses"
        ],
        minPlayers: 3,
        tags: [
          "easy",
          "seated"
        ],
        options: {
          rounds: 4,
          seconds: 45,
          oneLine: true
        },
        content: [
          "durian\n\u69B4\u83B2",
          "lantern\n\u706F\u7B3C",
          "snowman\n\u96EA\u4EBA",
          "fish\n\u9C7C",
          "star\n\u661F\u661F",
          "satay\n\u6C99\u7239",
          "slipper\n\u62D6\u978B",
          "sleigh\n\u96EA\u6A47",
          "kite\n\u98CE\u7B5D",
          "mountain\n\u5C71"
        ],
        note: "Draw type with one extra option: the drawing locks when the finger lifts.",
        taglineZh: "\u624B\u6307\u4E0D\u80FD\u79BB\u5F00\u5C4F\u5E55",
        rulesZh: [
          "\u753B\u753B\u7684\u4EBA\u4F1A\u62FF\u5230\u79D8\u5BC6\u8BCD",
          "\u7528\u4E00\u7B14\u753B\u5B8C",
          "\u5176\u4ED6\u4EBA\u8F93\u5165\u7B54\u6848"
        ],
        minutes: 6,
        ready: false,
        cat: "draw"
      },
      {
        id: "doodle-contest",
        name: "Doodle Contest",
        nameZh: "\u753B\u753B\u5927\u8D5B",
        type: "doodle",
        icon: "\u{1F3C5}",
        tagline: "Everyone draws the same thing",
        rules: [
          "Everyone draws the same word",
          "Drawings go up on the TV in pairs",
          "Vote for the better one"
        ],
        minPlayers: 4,
        tags: [
          "easy",
          "seated"
        ],
        options: {
          rounds: 2,
          seconds: 40
        },
        content: [
          "Santa eating durian\n\u5723\u8BDE\u8001\u4EBA\u5403\u69B4\u83B2",
          "a lion dance reindeer\n\u821E\u72EE\u7684\u9A6F\u9E7F",
          "the host as an elf\n\u4E3B\u4EBA\u53D8\u6210\u7CBE\u7075",
          "a snowman at the beach\n\u96EA\u4EBA\u5728\u6D77\u8FB9",
          "an auntie at a mega sale\n\u5B89\u5A23\u5728\u5927\u51CF\u4EF7\u73B0\u573A",
          "a cat in a Christmas tree\n\u5723\u8BDE\u6811\u4E0A\u7684\u732B"
        ],
        note: "Draw input for everyone at once, then the caption type's head-to-head vote.",
        taglineZh: "\u5927\u5BB6\u753B\u4E00\u6837\u7684\u4E1C\u897F",
        rulesZh: [
          "\u6BCF\u4E2A\u4EBA\u753B\u540C\u4E00\u4E2A\u8BCD",
          "\u753B\u4F1A\u4E24\u5F20\u4E24\u5F20\u4E0A\u7535\u89C6",
          "\u6295\u7ED9\u753B\u5F97\u6BD4\u8F83\u597D\u7684"
        ],
        minutes: 3,
        ready: false,
        cat: "draw"
      },
      {
        id: "frankensnowman",
        name: "Frankensnowman",
        nameZh: "\u62FC\u51D1\u96EA\u4EBA",
        type: "franken",
        icon: "\u{1F9DF}",
        tagline: "Head, body, legs, three artists",
        rules: [
          "Draw the head, body or legs",
          "You cannot see the other parts",
          "The TV joins them; vote for the best"
        ],
        minPlayers: 3,
        tags: [
          "crazy",
          "funny",
          "seated"
        ],
        options: {
          rounds: 1,
          seconds: 45
        },
        content: [],
        note: "Groups of three. Each phone draws one third of a canvas with small guide marks at the joins. The TV stacks them, then everyone votes.",
        taglineZh: "\u5934\u3001\u8EAB\u4F53\u3001\u811A\uFF0C\u4E09\u4E2A\u753B\u5BB6",
        rulesZh: [
          "\u753B\u5934\u3001\u8EAB\u4F53\u6216\u811A",
          "\u770B\u4E0D\u5230\u522B\u4EBA\u753B\u4EC0\u4E48",
          "\u7535\u89C6\u62FC\u8D77\u6765\uFF0C\u5927\u5BB6\u6295\u7968"
        ],
        minutes: 2,
        ready: false,
        cat: "draw"
      },
      {
        id: "shopping-list",
        name: "Santa's Shopping List",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u7684\u8D2D\u7269\u6E05\u5355",
        type: "memory",
        icon: "\u{1F4DD}",
        tagline: "He said it once, he will not say it again",
        rules: [
          "Study the items on the TV",
          "The screen goes dark, one disappears",
          "Tap the one that is missing"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "seated"
        ],
        options: {
          rounds: 5,
          seconds: 12
        },
        content: [
          {
            items: [
              "\u{1F96C}",
              "\u{1F95A}",
              "\u{1F41F}",
              "\u{1F9C4}",
              "\u{1F35A}",
              "\u{1F9FB}",
              "\u{1F34A}",
              "\u{1F95B}"
            ]
          },
          {
            items: [
              "\u{1F990}",
              "\u{1F35C}",
              "\u{1F33D}",
              "\u{1F344}",
              "\u{1F969}",
              "\u{1F962}",
              "\u{1F9CA}",
              "\u{1F372}"
            ]
          },
          {
            items: [
              "\u{1F9E7}",
              "\u{1F3EE}",
              "\u{1F34A}",
              "\u{1F9E8}",
              "\u{1F96E}",
              "\u{1F375}",
              "\u{1F95F}",
              "\u{1F41F}"
            ]
          },
          {
            items: [
              "\u{1F381}",
              "\u{1F384}",
              "\u{1F514}",
              "\u{1F370}",
              "\u{1F380}",
              "\u{1F385}",
              "\u2B50",
              "\u{1F9E6}"
            ]
          },
          {
            items: [
              "\u{1F34C}",
              "\u{1F349}",
              "\u{1F96D}",
              "\u{1F34D}",
              "\u{1F965}",
              "\u{1F347}",
              "\u{1F353}",
              "\u{1F351}"
            ]
          },
          {
            items: [
              "\u{1F9F4}",
              "\u{1F9FD}",
              "\u{1FAA3}",
              "\u{1F9F9}",
              "\u{1F9FA}",
              "\u{1F9FB}",
              "\u{1FAA5}",
              "\u{1F9FC}"
            ]
          },
          {
            items: [
              "\u2615",
              "\u{1F35E}",
              "\u{1F95A}",
              "\u{1F9C8}",
              "\u{1F95B}",
              "\u{1F36A}",
              "\u{1F375}",
              "\u{1F944}"
            ]
          },
          {
            items: [
              "\u{1FA74}",
              "\u{1F455}",
              "\u{1F9E2}",
              "\u{1F456}",
              "\u{1F9E6}",
              "\u{1F45C}",
              "\u{1F45F}",
              "\u{1F576}\uFE0F"
            ]
          },
          {
            items: [
              "\u{1F697}",
              "\u{1F6F5}",
              "\u{1F68C}",
              "\u{1F695}",
              "\u{1F6B2}",
              "\u2708\uFE0F",
              "\u{1F686}",
              "\u{1F6A2}"
            ]
          },
          {
            items: [
              "\u{1F400}",
              "\u{1F402}",
              "\u{1F405}",
              "\u{1F407}",
              "\u{1F409}",
              "\u{1F40D}",
              "\u{1F40E}",
              "\u{1F410}"
            ]
          }
        ],
        note: "Choice type with a first step: show the items for 8 seconds, hide them, then show them again without the missing one. Options are four of the items.",
        taglineZh: "\u4ED6\u53EA\u8BF4\u4E00\u6B21\uFF0C\u4E0D\u4F1A\u518D\u8BF4",
        rulesZh: [
          "\u8BB0\u4F4F\u7535\u89C6\u4E0A\u7684\u4E1C\u897F",
          "\u753B\u9762\u53D8\u9ED1\uFF0C\u6709\u4E00\u6837\u4E0D\u89C1\u4E86",
          "\u70B9\u51FA\u4E0D\u89C1\u7684\u90A3\u4E00\u6837"
        ],
        minutes: 4,
        ready: false,
        cat: "quiz"
      },
      {
        id: "who-wrote-that",
        name: "Letters to Santa",
        nameZh: "\u5199\u7ED9\u5723\u8BDE\u8001\u4EBA\u7684\u4FE1",
        type: "letters",
        icon: "\u{1F58A}\uFE0F",
        tagline: "Whose letter is this?",
        rules: [
          "Write your answer to Santa's question",
          "Letters appear with no names",
          "Vote for who you think wrote each one"
        ],
        minPlayers: 4,
        tags: [
          "funny",
          "seated"
        ],
        options: {
          rounds: 1,
          seconds: 45
        },
        content: [
          {
            q: "What did you get scolded for most as a child?\n\u4F60\u5C0F\u65F6\u5019\u6700\u5E38\u56E0\u4E3A\u4EC0\u4E48\u88AB\u9A82\uFF1F"
          },
          {
            q: "What food would you drive an hour for?\n\u4F60\u4F1A\u4E3A\u4E86\u4EC0\u4E48\u7F8E\u98DF\u5F00\u8F66\u4E00\u5C0F\u65F6\uFF1F"
          },
          {
            q: "What is your KTV song?\n\u4F60\u7684K\u6B4C\u5FC5\u70B9\u6B4C\u662F\u4EC0\u4E48\uFF1F"
          },
          {
            q: "What was your nickname in school?\n\u4F60\u5728\u5B66\u6821\u7684\u5916\u53F7\u662F\u4EC0\u4E48\uFF1F"
          },
          {
            q: "What would you do first with RM1 million?\n\u6709 RM100 \u4E07\uFF0C\u4F60\u7B2C\u4E00\u4EF6\u4E8B\u505A\u4EC0\u4E48\uFF1F"
          },
          {
            q: "What was the best Christmas gift you ever got?\n\u4F60\u6536\u8FC7\u6700\u68D2\u7684\u5723\u8BDE\u793C\u7269\u662F\u4EC0\u4E48\uFF1F"
          }
        ],
        note: "Write step, then a vote on players for five randomly chosen answers. Score for right guesses, and for fooling people.",
        taglineZh: "\u8FD9\u662F\u8C01\u5199\u7684\u4FE1\uFF1F",
        rulesZh: [
          "\u56DE\u7B54\u5723\u8BDE\u8001\u4EBA\u7684\u95EE\u9898",
          "\u4FE1\u4EF6\u51FA\u73B0\uFF0C\u4F46\u6CA1\u6709\u540D\u5B57",
          "\u6295\u7968\u731C\u662F\u8C01\u5199\u7684"
        ],
        minutes: 2,
        ready: false,
        cat: "together"
      },
      {
        id: "two-truths-one-bluff",
        name: "Two Truths, One Bluff",
        nameZh: "\u4E24\u771F\u4E00\u5047",
        type: "truths",
        icon: "\u{1F3AD}",
        tagline: "Confess to Santa, but lie once",
        rules: [
          "Type two true things and one lie",
          "The TV shows five players' lists",
          "Tap the lie in each"
        ],
        minPlayers: 4,
        tags: [
          "funny",
          "seated"
        ],
        options: {
          rounds: 5,
          seconds: 60
        },
        content: [],
        note: "Write three lines and mark the lie, then a choice question per chosen player.",
        taglineZh: "\u8DDF\u5723\u8BDE\u8001\u4EBA\u5766\u767D\uFF0C\u4F46\u6492\u4E00\u4E2A\u8C0E",
        rulesZh: [
          "\u5199\u4E24\u4EF6\u771F\u4E8B\u548C\u4E00\u4E2A\u8C0E",
          "\u7535\u89C6\u663E\u793A\u4E94\u4F4D\u73A9\u5BB6\u7684\u5185\u5BB9",
          "\u70B9\u51FA\u6BCF\u4E2A\u4EBA\u7684\u8C0E\u8BDD"
        ],
        minutes: 8,
        ready: false,
        cat: "bluff"
      },
      {
        id: "snowball-royale",
        name: "Snowball Royale",
        nameZh: "\u96EA\u7403\u5927\u6218",
        type: "royale",
        icon: "\u2694\uFE0F",
        tagline: "The only snow you will get this year",
        rules: [
          "Pick someone to throw at, or duck",
          "All throws land at once on the TV",
          "Three hits and you are a snowman"
        ],
        minPlayers: 4,
        tags: [
          "competitive",
          "crazy",
          "seated"
        ],
        options: {
          seconds: 12
        },
        content: [],
        note: "Everyone picks one action every 6 seconds: throw at a player, duck, or make a snowball. A throw uses one snowball. Out players become ghosts who can throw one last snowball. Last one standing wins.",
        taglineZh: "\u4ECA\u5E74\u4F60\u552F\u4E00\u4F1A\u770B\u5230\u7684\u96EA",
        rulesZh: [
          "\u9009\u4E00\u4E2A\u4EBA\u4E22\u96EA\u7403\uFF0C\u6216\u8EB2\u5F00",
          "\u96EA\u7403\u5728\u7535\u89C6\u4E0A\u540C\u65F6\u843D\u4E0B",
          "\u4E2D\u4E09\u6B21\u4F60\u5C31\u53D8\u96EA\u4EBA"
        ],
        minutes: 3,
        ready: false,
        cat: "race"
      },
      {
        id: "secret-mission",
        name: "Secret Santa Mission",
        nameZh: "\u795E\u79D8\u5723\u8BDE\u4EFB\u52A1",
        type: "mission",
        icon: "\u{1F935}",
        tagline: "A secret job for the whole night",
        rules: [
          "Your phone gives you a secret mission",
          "You have 3 minutes to do it unnoticed",
          "The other person confirms, and you score"
        ],
        minPlayers: 4,
        tags: [
          "crazy",
          "seated"
        ],
        options: {
          seconds: 180
        },
        content: [
          {
            q: 'Get someone to say "eaten already"\n\u8BA9\u522B\u4EBA\u8BF4\u51FA\u201C\u5403\u9971\u4E86\u201D'
          },
          {
            q: "Get someone to sing one line of a CNY song\n\u8BA9\u522B\u4EBA\u5531\u4E00\u53E5\u65B0\u5E74\u6B4C"
          },
          {
            q: "Get two people to argue about the best state for food\n\u8BA9\u4E24\u4E2A\u4EBA\u4E89\u8BBA\u54EA\u4E00\u5DDE\u6700\u597D\u5403"
          },
          {
            q: "Get someone to pour you a drink without asking directly\n\u8BA9\u522B\u4EBA\u5E2E\u4F60\u5012\u996E\u6599\uFF0C\u4F46\u4E0D\u80FD\u76F4\u63A5\u8BF4"
          },
          {
            q: "Get someone to tell you their SPM or exam story\n\u8BA9\u522B\u4EBA\u8BB2\u4ED6\u7684\u8003\u8BD5\u6545\u4E8B"
          },
          {
            q: "Swap seats with three different people\n\u8DDF\u4E09\u4E2A\u4E0D\u540C\u7684\u4EBA\u6362\u4F4D\u5B50"
          },
          {
            q: "Get someone to take a group photo with you in the middle\n\u8BA9\u522B\u4EBA\u8DDF\u4F60\u62CD\u5408\u7167\uFF0C\u4F60\u8981\u7AD9\u4E2D\u95F4"
          },
          {
            q: "Get someone to teach you a word in their dialect\n\u8BA9\u522B\u4EBA\u6559\u4F60\u4E00\u53E5\u4ED6\u7684\u65B9\u8A00"
          },
          {
            q: "Get someone to compliment your outfit\n\u8BA9\u522B\u4EBA\u79F0\u8D5E\u4F60\u7684\u8863\u670D"
          },
          {
            q: "Get someone to shout Huat ah!\n\u8BA9\u522B\u4EBA\u5927\u558A\u201C\u53D1\u554A\uFF01\u201D"
          }
        ],
        note: "Runs in the background between games. The target confirms on their own phone. One mission a player at a time.",
        taglineZh: "\u6574\u665A\u7684\u79D8\u5BC6\u5DE5\u4F5C",
        rulesZh: [
          "\u624B\u673A\u7ED9\u4F60\u4E00\u4E2A\u79D8\u5BC6\u4EFB\u52A1",
          "\u4E09\u5206\u949F\u5185\u5077\u5077\u5B8C\u6210",
          "\u8BF7\u5BF9\u65B9\u786E\u8BA4\u5C31\u5F97\u5206"
        ],
        minutes: 5,
        ready: false,
        cat: "bluff"
      },
      {
        id: "gift-snatch",
        name: "The Great Gift Snatch",
        nameZh: "\u62A2\u793C\u7269\u5927\u6218",
        type: "snatch",
        icon: "\u{1F9B9}",
        tagline: "Open it, or steal theirs",
        rules: [
          "On your turn, open a gift or steal one",
          "Steal a gift that is already open",
          "Gifts show their points at the very end"
        ],
        minPlayers: 4,
        tags: [
          "competitive",
          "luck",
          "seated",
          "gifts"
        ],
        options: {
          seconds: 12
        },
        content: [],
        note: "White elephant with virtual gifts on the TV. Hidden values from -20 to 100. Each gift can be stolen twice. With more than 10 players, draw 10 at random and let the rest bet on who ends up best.",
        taglineZh: "\u62C6\u793C\u7269\uFF0C\u8FD8\u662F\u62A2\u522B\u4EBA\u7684",
        rulesZh: [
          "\u8F6E\u5230\u4F60\u65F6\uFF0C\u62C6\u4E00\u4EFD\u6216\u62A2\u4E00\u4EFD",
          "\u53EF\u4EE5\u62A2\u5DF2\u7ECF\u6253\u5F00\u7684\u793C\u7269",
          "\u6700\u540E\u624D\u63ED\u6653\u793C\u7269\u7684\u5206\u6570"
        ],
        minutes: 4,
        ready: false,
        cat: "luck"
      },
      {
        id: "sleigh-steer",
        name: "Santa Dodges KLCC",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u98DE\u8D8A\u53CC\u5CF0\u5854",
        type: "dodge",
        icon: "\u{1F579}\uFE0F",
        tagline: "He has never flown over KL at night",
        rules: [
          "Hold left or right on your phone",
          "Dodge towers, cranes and kites",
          "Last sleigh flying wins"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "seated",
          "local"
        ],
        options: {
          seconds: 90
        },
        content: [],
        note: "Arcade: all sleighs share one sky on the TV and phones send left, right or none. Sleighs pass through one another. Speed rises until one is left.",
        taglineZh: "\u4ED6\u4ECE\u6765\u6CA1\u5728\u665A\u4E0A\u98DE\u8FC7\u5409\u9686\u5761",
        rulesZh: [
          "\u5728\u624B\u673A\u4E0A\u6309\u4F4F\u5DE6\u6216\u53F3",
          "\u8EB2\u5F00\u9AD8\u697C\u3001\u540A\u8F66\u548C\u98CE\u7B5D",
          "\u6700\u540E\u8FD8\u5728\u98DE\u7684\u8D62"
        ],
        minutes: 2,
        ready: false,
        cat: "race"
      },
      {
        id: "character-puzzle",
        name: "Santa Breaks the Characters",
        nameZh: "\u62C6\u5B57\u5927\u6311\u6218",
        type: "guess",
        icon: "\u{1F9E9}",
        tagline: "The elves dropped the Chinese characters",
        rules: [
          "Put the pieces together in your head",
          "Type the one Chinese character",
          "Faster guesses score more"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "calm",
          "seated",
          "chinese"
        ],
        options: {
          rounds: 6,
          seconds: 25
        },
        content: [
          {
            prompt: "\u6728 + \u6728",
            hints: [
              "Two trees\n\u4E24\u68F5\u6811"
            ],
            answers: [
              "\u6797"
            ]
          },
          {
            prompt: "\u65E5 + \u6708",
            hints: [
              "Bright\n\u5F88\u4EAE"
            ],
            answers: [
              "\u660E"
            ]
          },
          {
            prompt: "\u5973 + \u5B50",
            hints: [
              "Good\n\u4E0D\u574F"
            ],
            answers: [
              "\u597D"
            ]
          },
          {
            prompt: "\u4EBA + \u4EBA + \u4EBA",
            hints: [
              "A crowd\n\u5F88\u591A\u4EBA"
            ],
            answers: [
              "\u4F17"
            ]
          },
          {
            prompt: "\u96E8 + \u5F50",
            hints: [
              "Never falls in KL\n\u5409\u9686\u5761\u6CA1\u6709"
            ],
            answers: [
              "\u96EA"
            ]
          },
          {
            prompt: "\u738B + \u89C1",
            hints: [
              "Now, or cash\n\u548C\u94B1\u6709\u5173"
            ],
            answers: [
              "\u73B0"
            ]
          },
          {
            prompt: "\u53E3 + \u53E3 + \u53E3",
            hints: [
              "Taste it\n\u5C1D\u4E00\u5C1D"
            ],
            answers: [
              "\u54C1"
            ]
          },
          {
            prompt: "\u9C7C + \u7F8A",
            hints: [
              "Fresh and tasty\n\u5F88\u597D\u5403"
            ],
            answers: [
              "\u9C9C"
            ]
          },
          {
            prompt: "\u53C8 + \u571F",
            hints: [
              "First word of Christmas in Chinese\n\u2026\u2026\u8BDE\u8282"
            ],
            answers: [
              "\u5723"
            ]
          },
          {
            prompt: "\u7530 + \u529B",
            hints: [
              "A type of person\n\u4E00\u79CD\u4EBA"
            ],
            answers: [
              "\u7537"
            ]
          },
          {
            prompt: "\u6728 + \u5BF9",
            hints: [
              "Christmas ____\n\u5723\u8BDE\u2026\u2026"
            ],
            answers: [
              "\u6811"
            ]
          },
          {
            prompt: "\u5DE5 + \u7E9F",
            hints: [
              "Santa's colour\n\u5723\u8BDE\u8001\u4EBA\u7684\u989C\u8272"
            ],
            answers: [
              "\u7EA2"
            ]
          }
        ],
        taglineZh: "\u7CBE\u7075\u628A\u6C49\u5B57\u6454\u788E\u4E86",
        rulesZh: [
          "\u5728\u8111\u91CC\u628A\u90E8\u4EF6\u62FC\u8D77\u6765",
          "\u8F93\u5165\u90A3\u4E2A\u6C49\u5B57",
          "\u8D8A\u5FEB\u731C\u4E2D\uFF0C\u5206\u6570\u8D8A\u9AD8"
        ],
        minutes: 4,
        ready: true,
        cat: "words"
      },
      {
        id: "fill-the-idiom",
        name: "Snow on the Idiom",
        nameZh: "\u6210\u8BED\u88AB\u96EA\u76D6\u4F4F",
        type: "guess",
        icon: "\u2744\uFE0F",
        tagline: "Snow is covering one character",
        rules: [
          "One character is hidden by snow",
          "Type the missing character",
          "Faster guesses score more"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "easy",
          "seated",
          "chinese"
        ],
        options: {
          rounds: 6,
          seconds: 20
        },
        content: [
          {
            prompt: "\u96EA\u4E2D\u9001\u2744\uFE0F",
            hints: [
              "Help when it is needed\n\u5728\u9700\u8981\u65F6\u5E2E\u5FD9"
            ],
            answers: [
              "\u70AD"
            ]
          },
          {
            prompt: "\u606D\u559C\u53D1\u2744\uFE0F",
            hints: [
              "We all want it\n\u5927\u5BB6\u90FD\u60F3\u8981"
            ],
            answers: [
              "\u8D22"
            ]
          },
          {
            prompt: "\u5E74\u5E74\u6709\u2744\uFE0F",
            hints: [
              "Sounds like fish\n\u542C\u8D77\u6765\u50CF\u9C7C"
            ],
            answers: [
              "\u4F59"
            ]
          },
          {
            prompt: "\u2744\uFE0F\u5230\u6210\u529F",
            hints: [
              "An animal\n\u4E00\u79CD\u52A8\u7269"
            ],
            answers: [
              "\u9A6C"
            ]
          },
          {
            prompt: "\u4E00\u5E06\u98CE\u2744\uFE0F",
            hints: [
              "Smooth\n\u5F88\u987A\u5229"
            ],
            answers: [
              "\u987A"
            ]
          },
          {
            prompt: "\u753B\u86C7\u6DFB\u2744\uFE0F",
            hints: [
              "Feet\n\u811A"
            ],
            answers: [
              "\u8DB3"
            ]
          },
          {
            prompt: "\u4EBA\u5C71\u4EBA\u2744\uFE0F",
            hints: [
              "The mall at Christmas\n\u5723\u8BDE\u8282\u7684\u5546\u573A"
            ],
            answers: [
              "\u6D77"
            ]
          },
          {
            prompt: "\u6D25\u6D25\u6709\u2744\uFE0F",
            hints: [
              "Delicious\n\u5F88\u597D\u5403"
            ],
            answers: [
              "\u5473"
            ]
          },
          {
            prompt: "\u5927\u2744\uFE0F\u5927\u5229",
            hints: [
              "Lucky\n\u5E78\u8FD0"
            ],
            answers: [
              "\u5409"
            ]
          },
          {
            prompt: "\u51B0\u5929\u2744\uFE0F\u5730",
            hints: [
              "White and cold\n\u53C8\u767D\u53C8\u51B7"
            ],
            answers: [
              "\u96EA"
            ]
          },
          {
            prompt: "\u624B\u5FD9\u2744\uFE0F\u4E71",
            hints: [
              "Body part\n\u8EAB\u4F53\u90E8\u4F4D"
            ],
            answers: [
              "\u811A"
            ]
          },
          {
            prompt: "\u5FC3\u60F3\u4E8B\u2744\uFE0F",
            hints: [
              "A CNY wish\n\u65B0\u5E74\u795D\u798F"
            ],
            answers: [
              "\u6210"
            ]
          }
        ],
        taglineZh: "\u96EA\u76D6\u4F4F\u4E86\u4E00\u4E2A\u5B57",
        rulesZh: [
          "\u6709\u4E00\u4E2A\u5B57\u88AB\u96EA\u76D6\u4F4F",
          "\u8F93\u5165\u4E0D\u89C1\u7684\u5B57",
          "\u8D8A\u5FEB\u731C\u4E2D\uFF0C\u5206\u6570\u8D8A\u9AD8"
        ],
        minutes: 3,
        ready: true,
        cat: "words"
      },
      {
        id: "whisper-challenge",
        name: "Loud Music Whisper",
        nameZh: "\u6234\u8033\u673A\u731C\u8BDD",
        type: "room",
        icon: "\u{1F3A7}",
        tagline: "Loud carols in your ears, read my lips",
        rules: [
          "One player wears headphones, music loud",
          "A friend says the sentence, no actions",
          "Guess it right to score"
        ],
        minPlayers: 2,
        tags: [
          "crazy",
          "funny",
          "talking",
          "seated",
          "shows"
        ],
        options: {
          rounds: 5,
          seconds: 45,
          judge: "host",
          needs: [
            "Headphones\n\u8033\u673A"
          ],
          performer: true
        },
        content: [
          "Santa Claus ate my chicken rice\n\u5723\u8BDE\u8001\u4EBA\u5403\u4E86\u6211\u7684\u9E21\u996D",
          "Rudolph wants bubble tea, less sugar\n\u9C81\u9053\u592B\u8981\u559D\u73CD\u73E0\u5976\u8336\u5C11\u7CD6",
          "My auntie danced on the Christmas tree\n\u6211\u7684\u5B89\u5A23\u5728\u5723\u8BDE\u6811\u4E0A\u8DF3\u821E",
          "Who took my left slipper?\n\u8C01\u62FF\u4E86\u6211\u7684\u5DE6\u811A\u62D6\u978B\uFF1F",
          "The turkey is still frozen\n\u706B\u9E21\u8FD8\u6CA1\u89E3\u51BB",
          "Santa is stuck in the condo lift\n\u5723\u8BDE\u8001\u4EBA\u56F0\u5728\u516C\u5BD3\u7535\u68AF\u91CC",
          "Seven snowmen went to Genting\n\u4E03\u4E2A\u96EA\u4EBA\u53BB\u4E86\u4E91\u9876",
          "Uncle won at mahjong again\n\u5B89\u54E5\u6253\u9EBB\u5C06\u53C8\u8D62\u4E86",
          "Please return my Tupperware\n\u8BF7\u8FD8\u6211\u4FDD\u9C9C\u76D2",
          "I put durian in the stocking\n\u6211\u628A\u69B4\u83B2\u653E\u8FDB\u5723\u8BDE\u889C"
        ],
        taglineZh: "\u8033\u6735\u5F88\u5435\uFF0C\u53EA\u80FD\u770B\u5634\u578B",
        rulesZh: [
          "\u4E00\u4E2A\u4EBA\u6234\u8033\u673A\uFF0C\u97F3\u4E50\u5F00\u5927\u58F0",
          "\u670B\u53CB\u8BF4\u53E5\u5B50\uFF0C\u4E0D\u80FD\u505A\u52A8\u4F5C",
          "\u731C\u5BF9\u5C31\u5F97\u5206"
        ],
        minutes: 6,
        ready: true,
        cat: "talk"
      },
      {
        id: "try-not-to-laugh",
        name: "Try Not to Laugh",
        nameZh: "\u5FCD\u7B11\u5927\u8D5B",
        type: "room",
        icon: "\u{1F610}",
        tagline: "Christmas Eve is a serious matter",
        rules: [
          "Two players stare at each other",
          "Both do silly Christmas faces, no touching",
          "First to laugh is out"
        ],
        minPlayers: 2,
        tags: [
          "crazy",
          "funny"
        ],
        options: {
          rounds: 1,
          seconds: 45,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        taglineZh: "\u5E73\u5B89\u591C\u662F\u5F88\u4E25\u8083\u7684",
        rulesZh: [
          "\u4E24\u4E2A\u4EBA\u4E92\u76F8\u770B",
          "\u505A\u641E\u7B11\u5723\u8BDE\u8868\u60C5\uFF0C\u4E0D\u80FD\u78B0\u5BF9\u65B9",
          "\u5148\u7B11\u7684\u4EBA\u51FA\u5C40"
        ],
        minutes: 2,
        ready: true,
        cat: "act"
      },
      {
        id: "human-christmas-tree",
        name: "Human Christmas Tree",
        nameZh: "\u4EBA\u8089\u5723\u8BDE\u6811",
        type: "room",
        icon: "\u{1F384}",
        tagline: "Your friend is now furniture",
        rules: [
          "Make teams and pick one tree",
          "Decorate them with anything in the house",
          "Everyone votes for the best tree"
        ],
        minPlayers: 6,
        tags: [
          "crazy",
          "funny",
          "teams",
          "active"
        ],
        options: {
          rounds: 1,
          seconds: 180,
          judge: "vote",
          needs: [
            "Tinsel, ribbon, anything harmless\n\u5F69\u5E26\u3001\u4E1D\u5E26\uFF0C\u5B89\u5168\u7684\u4E1C\u897F\u90FD\u884C"
          ],
          performer: false
        },
        content: [],
        taglineZh: "\u4F60\u7684\u670B\u53CB\u73B0\u5728\u662F\u5BB6\u5177",
        rulesZh: [
          "\u5206\u961F\uFF0C\u9009\u4E00\u4E2A\u4EBA\u5F53\u6811",
          "\u7528\u5BB6\u91CC\u7684\u4E1C\u897F\u88C5\u9970\u4ED6",
          "\u5927\u5BB6\u6295\u7968\u9009\u6700\u7F8E\u7684\u6811"
        ],
        minutes: 4,
        ready: true,
        cat: "move"
      },
      {
        id: "santa-belly",
        name: "Santa's Big Belly",
        nameZh: "\u5723\u8BDE\u5927\u809A\u5B50",
        type: "room",
        icon: "\u{1F388}",
        tagline: "Stuff the shirt, become the boss",
        rules: [
          "Wear a very big shirt",
          "Your team stuffs balloons inside",
          "Most balloons in the time wins"
        ],
        minPlayers: 4,
        tags: [
          "crazy",
          "teams",
          "active"
        ],
        options: {
          rounds: 1,
          seconds: 90,
          judge: "host",
          needs: [
            "Balloons\n\u6C14\u7403",
            "1 very big shirt per team\n\u6BCF\u961F 1 \u4EF6\u8D85\u5927\u8863\u670D"
          ],
          performer: false
        },
        content: [],
        taglineZh: "\u585E\u6EE1\u8863\u670D\uFF0C\u53D8\u6210\u8001\u677F",
        rulesZh: [
          "\u7A7F\u4E00\u4EF6\u5F88\u5927\u7684\u8863\u670D",
          "\u961F\u53CB\u628A\u6C14\u7403\u585E\u8FDB\u53BB",
          "\u65F6\u95F4\u5185\u585E\u6700\u591A\u7684\u8D62"
        ],
        minutes: 2,
        ready: true,
        cat: "move"
      },
      {
        id: "jingle-shake",
        name: "Jingle Shake It Off",
        nameZh: "\u7529\u94C3\u94DB",
        type: "room",
        icon: "\u{1F57A}",
        tagline: "Shake it until the box is empty",
        rules: [
          "Tie a tissue box with balls to your waist",
          "Shake until everything falls out",
          "No hands; first empty box wins"
        ],
        minPlayers: 2,
        tags: [
          "crazy",
          "active"
        ],
        options: {
          rounds: 1,
          seconds: 60,
          judge: "host",
          needs: [
            "Empty tissue boxes\n\u7A7A\u7EB8\u5DFE\u76D2",
            "Ping-pong balls or bells\n\u4E52\u4E53\u7403\u6216\u94C3\u94DB",
            "String\n\u7EF3\u5B50"
          ],
          performer: false
        },
        content: [],
        taglineZh: "\u6447\u5230\u76D2\u5B50\u7A7A\u4E3A\u6B62",
        rulesZh: [
          "\u628A\u88C5\u7403\u7684\u7EB8\u5DFE\u76D2\u7ED1\u5728\u8170\u4E0A",
          "\u6447\u5230\u5168\u90E8\u6389\u51FA\u6765",
          "\u4E0D\u80FD\u7528\u624B\uFF0C\u6700\u5148\u7A7A\u7684\u8D62"
        ],
        minutes: 2,
        ready: true,
        cat: "move"
      },
      {
        id: "cotton-beard",
        name: "Santa Beard Race",
        nameZh: "\u5723\u8BDE\u80E1\u5B50\u5927\u8D5B",
        type: "room",
        icon: "\u{1F9D4}",
        tagline: "Face first into the cotton",
        rules: [
          "Put a little lotion on your chin",
          "Dip into cotton balls, no hands",
          "Biggest beard in the time wins"
        ],
        minPlayers: 2,
        tags: [
          "crazy",
          "active"
        ],
        options: {
          rounds: 1,
          seconds: 60,
          judge: "vote",
          needs: [
            "Cotton balls\n\u68C9\u82B1\u7403",
            "Lotion or petroleum jelly\n\u6DA6\u80A4\u971C\u6216\u51E1\u58EB\u6797"
          ],
          performer: false
        },
        content: [],
        note: "Skip it for anyone with sensitive skin.",
        taglineZh: "\u8138\u5148\u8FDB\u68C9\u82B1\u5806",
        rulesZh: [
          "\u4E0B\u5DF4\u6D82\u4E00\u70B9\u6DA6\u80A4\u971C",
          "\u8138\u6CBE\u68C9\u82B1\u7403\uFF0C\u4E0D\u80FD\u7528\u624B",
          "\u65F6\u95F4\u5185\u80E1\u5B50\u6700\u5927\u7684\u8D62"
        ],
        minutes: 2,
        ready: true,
        cat: "move"
      },
      {
        id: "bottle-flip",
        name: "Christmas Bottle Flip",
        nameZh: "\u5723\u8BDE\u7FFB\u74F6\u5B50",
        type: "room",
        icon: "\u{1F37E}",
        tagline: "Teenagers have trained for years",
        rules: [
          "Flip a bottle one third full of water",
          "It must land standing",
          "Most landings in the time wins"
        ],
        minPlayers: 2,
        tags: [
          "competitive",
          "shows"
        ],
        options: {
          rounds: 1,
          seconds: 60,
          judge: "host",
          needs: [
            "Plastic water bottles\n\u5851\u6599\u6C34\u74F6"
          ],
          performer: false
        },
        content: [],
        taglineZh: "\u5E74\u8F7B\u4EBA\u7EC3\u4E86\u597D\u591A\u5E74",
        rulesZh: [
          "\u74F6\u5B50\u88C5\u4E09\u5206\u4E4B\u4E00\u7684\u6C34\u518D\u7FFB",
          "\u843D\u5730\u8981\u7AD9\u7740",
          "\u65F6\u95F4\u5185\u6210\u529F\u6700\u591A\u7684\u8D62"
        ],
        minutes: 2,
        ready: true,
        cat: "skill"
      },
      {
        id: "dance-off",
        name: "Santa Dance-Off",
        nameZh: "\u5723\u8BDE\u5C2C\u821E",
        type: "room",
        icon: "\u{1F57A}",
        tagline: "Fifteen seconds of shame each",
        rules: [
          "Two dancers face each other",
          "Dance to the music for 15 seconds each",
          "Everyone votes for the winner"
        ],
        minPlayers: 2,
        tags: [
          "competitive",
          "crazy",
          "music",
          "active",
          "shows"
        ],
        options: {
          rounds: 1,
          seconds: 60,
          judge: "vote",
          needs: [],
          performer: false
        },
        content: [],
        taglineZh: "\u6BCF\u4EBA\u4E22\u8138\u5341\u4E94\u79D2",
        rulesZh: [
          "\u4E24\u4E2A\u4EBA\u9762\u5BF9\u9762",
          "\u8DDF\u7740\u97F3\u4E50\u5404\u8DF3 15 \u79D2",
          "\u5927\u5BB6\u6295\u7968\u9009\u8D62\u5BB6"
        ],
        minutes: 2,
        ready: true,
        cat: "music"
      },
      {
        id: "dice-gift-exchange",
        name: "Dice Gift Exchange",
        nameZh: "\u63B7\u9AB0\u5B50\u6362\u793C\u7269",
        type: "room",
        icon: "\u{1F3B2}",
        tagline: "Your present is only yours until someone rolls",
        rules: [
          "Everyone holds a present and rolls in turn",
          "Do what the TV says for your number",
          "Keep what you hold when time is up"
        ],
        minPlayers: 5,
        tags: [
          "easy",
          "calm",
          "luck",
          "seated",
          "gifts",
          "money"
        ],
        options: {
          rounds: 1,
          seconds: 240,
          judge: "host",
          needs: [
            "1 wrapped present each\n\u6BCF\u4EBA 1 \u4EFD\u5305\u597D\u7684\u793C\u7269",
            "1 dice\n1 \u7C92\u9AB0\u5B50"
          ],
          performer: false
        },
        content: [],
        note: "1: swap with the left. 2: swap with the right. 3: swap with anyone. 4: everyone passes left. 5: everyone passes right. 6: shout Ho Ho Huat and keep yours. Everyone holding a gift at the end gets the same points.",
        taglineZh: "\u522B\u4EBA\u8FD8\u6CA1\u63B7\u9AB0\u5B50\uFF0C\u793C\u7269\u624D\u662F\u4F60\u7684",
        rulesZh: [
          "\u6BCF\u4EBA\u62FF\u4E00\u4EFD\u793C\u7269\uFF0C\u8F6E\u6D41\u63B7\u9AB0\u5B50",
          "\u6309\u70B9\u6570\u7167\u7535\u89C6\u8BF4\u7684\u505A",
          "\u65F6\u95F4\u5230\uFF0C\u624B\u4E0A\u7684\u5C31\u662F\u4F60\u7684"
        ],
        minutes: 5,
        ready: true,
        cat: "luck"
      },
      {
        id: "lyric-relay",
        name: "Lyric Relay",
        nameZh: "\u6B4C\u8BCD\u63A5\u9F99",
        type: "room",
        icon: "\u{1F3B6}",
        tagline: "The last word starts the next song",
        rules: [
          "A team sings one line of any song",
          "Next team starts with its last word",
          "Ten seconds late and you are out"
        ],
        minPlayers: 4,
        tags: [
          "easy",
          "teams",
          "music",
          "shows"
        ],
        options: {
          rounds: 1,
          seconds: 150,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        note: "Same sound is fine, any tone or language. At least one Christmas song each.",
        taglineZh: "\u6700\u540E\u4E00\u4E2A\u5B57\u63A5\u4E0B\u4E00\u9996\u6B4C",
        rulesZh: [
          "\u4E00\u961F\u5531\u4EFB\u4F55\u6B4C\u7684\u4E00\u53E5",
          "\u4E0B\u4E00\u961F\u7528\u6700\u540E\u4E00\u4E2A\u5B57\u5F00\u5934",
          "\u8D85\u8FC7\u5341\u79D2\u5C31\u51FA\u5C40"
        ],
        minutes: 3,
        ready: true,
        cat: "music"
      },
      {
        id: "cola-or-kicap",
        name: "Cola or Kicap?",
        nameZh: "\u53EF\u4E50\u8FD8\u662F\u9171\u6CB9",
        type: "spot",
        icon: "\u{1F964}",
        tagline: "Santa poured one cup of soya sauce",
        rules: [
          "Four cups look exactly the same",
          "Pick one on your phone",
          "One is soya sauce; avoid it to score"
        ],
        minPlayers: 2,
        tags: [
          "easy",
          "calm",
          "luck",
          "seated",
          "food"
        ],
        options: {
          rounds: 5,
          seconds: 12,
          bad: 1
        },
        content: [
          {
            q: "Santa is thirsty. He poured four cups.\n\u5723\u8BDE\u8001\u4EBA\u53E3\u6E34\uFF0C\u5012\u4E86\u56DB\u676F\u3002",
            options: [
              "Cup 1\n\u7B2C 1 \u676F",
              "Cup 2\n\u7B2C 2 \u676F",
              "Cup 3\n\u7B2C 3 \u676F",
              "Cup 4\n\u7B2C 4 \u676F"
            ]
          },
          {
            q: "The elves are giggling.\n\u7CBE\u7075\u5728\u5077\u7B11\u3002",
            options: [
              "Cup 1\n\u7B2C 1 \u676F",
              "Cup 2\n\u7B2C 2 \u676F",
              "Cup 3\n\u7B2C 3 \u676F",
              "Cup 4\n\u7B2C 4 \u676F"
            ]
          },
          {
            q: "Rudolph sniffed one and walked away.\n\u9C81\u9053\u592B\u95FB\u4E86\u4E00\u676F\u5C31\u8D70\u5F00\u4E86\u3002",
            options: [
              "Cup 1\n\u7B2C 1 \u676F",
              "Cup 2\n\u7B2C 2 \u676F",
              "Cup 3\n\u7B2C 3 \u676F",
              "Cup 4\n\u7B2C 4 \u676F"
            ]
          },
          {
            q: "One of them has no bubbles. Or does it?\n\u6709\u4E00\u676F\u6CA1\u6709\u6C14\u6CE1\u3002\u662F\u5417\uFF1F",
            options: [
              "Cup 1\n\u7B2C 1 \u676F",
              "Cup 2\n\u7B2C 2 \u676F",
              "Cup 3\n\u7B2C 3 \u676F",
              "Cup 4\n\u7B2C 4 \u676F"
            ]
          },
          {
            q: "Uncle says all are safe.\n\u5B89\u54E5\u8BF4\u5168\u90E8\u90FD\u5B89\u5168\u3002",
            options: [
              "Cup 1\n\u7B2C 1 \u676F",
              "Cup 2\n\u7B2C 2 \u676F",
              "Cup 3\n\u7B2C 3 \u676F",
              "Cup 4\n\u7B2C 4 \u676F"
            ]
          },
          {
            q: "Auntie is missing her soya sauce.\n\u5B89\u5A23\u7684\u9171\u6CB9\u4E0D\u89C1\u4E86\u3002",
            options: [
              "Cup 1\n\u7B2C 1 \u676F",
              "Cup 2\n\u7B2C 2 \u676F",
              "Cup 3\n\u7B2C 3 \u676F",
              "Cup 4\n\u7B2C 4 \u676F"
            ]
          },
          {
            q: "Someone moved the cups.\n\u6709\u4EBA\u52A8\u8FC7\u676F\u5B50\u3002",
            options: [
              "Cup 1\n\u7B2C 1 \u676F",
              "Cup 2\n\u7B2C 2 \u676F",
              "Cup 3\n\u7B2C 3 \u676F",
              "Cup 4\n\u7B2C 4 \u676F"
            ]
          },
          {
            q: "This one smells like chicken rice.\n\u8FD9\u676F\u6709\u9E21\u996D\u7684\u5473\u9053\u3002",
            options: [
              "Cup 1\n\u7B2C 1 \u676F",
              "Cup 2\n\u7B2C 2 \u676F",
              "Cup 3\n\u7B2C 3 \u676F",
              "Cup 4\n\u7B2C 4 \u676F"
            ]
          },
          {
            q: "You feel brave tonight.\n\u4F60\u4ECA\u665A\u5F88\u52C7\u6562\u3002",
            options: [
              "Cup 1\n\u7B2C 1 \u676F",
              "Cup 2\n\u7B2C 2 \u676F",
              "Cup 3\n\u7B2C 3 \u676F",
              "Cup 4\n\u7B2C 4 \u676F"
            ]
          },
          {
            q: "Last cup. Bottoms up!\n\u6700\u540E\u4E00\u676F\uFF0C\u5E72\u4E86\uFF01",
            options: [
              "Cup 1\n\u7B2C 1 \u676F",
              "Cup 2\n\u7B2C 2 \u676F",
              "Cup 3\n\u7B2C 3 \u676F",
              "Cup 4\n\u7B2C 4 \u676F"
            ]
          }
        ],
        taglineZh: "\u5723\u8BDE\u8001\u4EBA\u5012\u4E86\u4E00\u676F\u9171\u6CB9",
        rulesZh: [
          "\u56DB\u4E2A\u676F\u5B50\u770B\u8D77\u6765\u4E00\u6A21\u4E00\u6837",
          "\u5728\u624B\u673A\u4E0A\u9009\u4E00\u4E2A",
          "\u4E00\u676F\u662F\u9171\u6CB9\uFF0C\u907F\u5F00\u5C31\u5F97\u5206"
        ],
        minutes: 2,
        ready: true,
        cat: "luck"
      },
      {
        id: "duel-tug-of-war",
        name: "Christmas Tug of War",
        nameZh: "\u5723\u8BDE\u62D4\u6CB3",
        type: "mash",
        icon: "\u{1F4AA}",
        tagline: "Santa on one side, Rudolph on the other",
        taglineZh: "\u5DE6\u8FB9\u5723\u8BDE\u8001\u4EBA\uFF0C\u53F3\u8FB9\u9C81\u9053\u592B",
        rules: [
          "Tap as fast as you can",
          "Every tap pulls the rope your way",
          "Pull them over the line to win"
        ],
        rulesZh: [
          "\u7528\u6700\u5FEB\u901F\u5EA6\u70B9\u624B\u673A",
          "\u6BCF\u70B9\u4E00\u4E0B\uFF0C\u7EF3\u5B50\u5C31\u9760\u8FD1\u4F60",
          "\u628A\u5BF9\u65B9\u62C9\u8FC7\u7EBF\u5C31\u8D62"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "competitive",
          "seated",
          "animals"
        ],
        options: {
          seconds: 15,
          gesture: "tap",
          runner: "\u{1F4AA}"
        },
        content: [],
        note: "Best drawn as one rope in the middle of the TV that moves by the difference in taps. The normal race view also works.",
        minutes: 2,
        ready: true,
        cat: "race"
      },
      {
        id: "duel-steal-the-lettuce",
        name: "Reindeer Lion Steals the Lettuce",
        nameZh: "\u9A6F\u9E7F\u72EE\u62A2\u91C7\u9752",
        type: "mash",
        icon: "\u{1F981}",
        tagline: "Lions with red noses, one Christmas lettuce",
        taglineZh: "\u4E24\u53EA\u7EA2\u9F3B\u5B50\u72EE\u5B50\uFF0C\u4E00\u68F5\u5723\u8BDE\u751F\u83DC",
        rules: [
          "Tap left and right in turn",
          "Keep the rhythm or your lion trips",
          "First lion to the lettuce wins"
        ],
        rulesZh: [
          "\u5DE6\u53F3\u8F6E\u6D41\u70B9",
          "\u8282\u594F\u4E71\u4E86\u72EE\u5B50\u4F1A\u8DCC\u5012",
          "\u5148\u91C7\u5230\u9752\u7684\u8D62"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "competitive",
          "seated",
          "food",
          "local",
          "animals"
        ],
        options: {
          seconds: 20,
          gesture: "alternate",
          runner: "\u{1F981}"
        },
        content: [],
        minutes: 2,
        ready: true,
        cat: "race"
      },
      {
        id: "duel-money-tree",
        name: "Shake the Money Tree",
        nameZh: "\u6447\u94B1\u5723\u8BDE\u6811",
        type: "mash",
        icon: "\u{1F4B0}",
        tagline: "Ten seconds to shake out every ringgit",
        taglineZh: "\u5341\u79D2\u5185\u628A\u94B1\u5168\u90E8\u6447\u4E0B\u6765",
        rules: [
          "Hold your phone tight",
          "Shake it for ten seconds",
          "Most money on the floor wins"
        ],
        rulesZh: [
          "\u628A\u624B\u673A\u6293\u7D27",
          "\u7528\u529B\u6447\u5341\u79D2",
          "\u6389\u6700\u591A\u94B1\u7684\u8D62"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "crazy",
          "seated",
          "money"
        ],
        options: {
          seconds: 10,
          gesture: "shake",
          runner: "\u{1F4B0}"
        },
        content: [],
        minutes: 2,
        ready: true,
        cat: "race"
      },
      {
        id: "duel-last-parking-spot",
        name: "Santa's Last Parking Spot",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u62A2\u8F66\u4F4D",
        type: "mash",
        icon: "\u{1F697}",
        tagline: "One spot at the mall, two sleighs",
        taglineZh: "\u5546\u573A\u4E00\u4E2A\u8F66\u4F4D\uFF0C\u4E24\u8F86\u96EA\u6A47",
        rules: [
          "Tap to drive to the spot",
          "Stop when the guard looks",
          "First to park wins"
        ],
        rulesZh: [
          "\u70B9\u624B\u673A\u5F80\u8F66\u4F4D\u5F00",
          "\u4FDD\u5B89\u770B\u8FC7\u6765\u5C31\u505C",
          "\u5148\u505C\u597D\u7684\u8D62"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "competitive",
          "seated"
        ],
        options: {
          seconds: 30,
          gesture: "tap",
          redLight: true,
          runner: "\u{1F697}"
        },
        content: [],
        minutes: 2,
        ready: true,
        cat: "race"
      },
      {
        id: "duel-last-chicken-wing",
        name: "Last Christmas Drumstick",
        nameZh: "\u6700\u540E\u4E00\u53EA\u5723\u8BDE\u9E21\u817F",
        type: "react",
        icon: "\u{1F357}",
        tagline: "Christmas is for sharing. Not this.",
        taglineZh: "\u5723\u8BDE\u8282\u8981\u5206\u4EAB\uFF0C\u9E21\u817F\u9664\u5916",
        rules: [
          "Watch the plate on the TV",
          "Tap when the drumstick appears",
          "Grab the wrong thing and you lose the point"
        ],
        rulesZh: [
          "\u770B\u7740\u7535\u89C6\u4E0A\u7684\u76D8\u5B50",
          "\u9E21\u817F\u4E00\u51FA\u73B0\u5C31\u70B9",
          "\u6293\u9519\u5C31\u5931\u5206"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "competitive",
          "seated",
          "food",
          "childhood",
          "animals"
        ],
        options: {
          rounds: 7,
          target: "\u{1F357}",
          decoys: [
            "\u{1F966}",
            "\u{1F364}",
            "\u{1F95A}",
            "\u{1F336}\uFE0F",
            "\u{1F9B4}"
          ]
        },
        content: [],
        minutes: 2,
        ready: true,
        cat: "race"
      },
      {
        id: "duel-fight-for-the-bill",
        name: "Fight for the Christmas Bill",
        nameZh: "\u62A2\u4ED8\u5723\u8BDE\u5927\u9910",
        type: "react",
        icon: "\u{1F9FE}",
        tagline: "The real Malaysian Chinese sport",
        taglineZh: "\u771F\u6B63\u7684\u534E\u4EBA\u8FD0\u52A8",
        rules: [
          "The waiter brings many things",
          "Tap when the bill appears",
          "Fastest hand pays, and wins respect"
        ],
        rulesZh: [
          "\u670D\u52A1\u5458\u62FF\u6765\u5F88\u591A\u4E1C\u897F",
          "\u8D26\u5355\u4E00\u51FA\u73B0\u5C31\u70B9",
          "\u624B\u6700\u5FEB\u7684\u4ED8\u94B1\uFF0C\u4E5F\u8D62\u5F97\u5C0A\u656C"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "competitive",
          "easy",
          "seated",
          "food",
          "local",
          "money"
        ],
        options: {
          rounds: 7,
          target: "\u{1F9FE}",
          decoys: [
            "\u{1F375}",
            "\u{1F962}",
            "\u{1F9FB}",
            "\u{1F34A}",
            "\u{1F41F}"
          ]
        },
        content: [],
        minutes: 2,
        ready: true,
        cat: "race"
      },
      {
        id: "duel-eight-seconds",
        name: "Santa's Lucky Eight",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u7684\u5E78\u8FD0\u516B",
        type: "timing",
        icon: "\u{1F3B1}",
        tagline: "The luckiest number, exactly",
        taglineZh: "\u6700\u65FA\u7684\u6570\u5B57\uFF0C\u521A\u521A\u597D",
        rules: [
          "Count eight seconds in your head",
          "Tap at exactly eight",
          "Closest wins the round"
        ],
        rulesZh: [
          "\u5728\u5FC3\u91CC\u6570\u516B\u79D2",
          "\u6B63\u597D\u516B\u79D2\u65F6\u70B9",
          "\u6700\u63A5\u8FD1\u7684\u8D62\u8FD9\u5C40"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "easy",
          "seated"
        ],
        options: {
          rounds: 5,
          min: 8,
          max: 8
        },
        content: [],
        minutes: 2,
        ready: true,
        cat: "race"
      },
      {
        id: "duel-abacus-king",
        name: "Elf Abacus King",
        nameZh: "\u7CBE\u7075\u5FC3\u7B97\u738B",
        type: "choice",
        icon: "\u{1F9EE}",
        tagline: "Santa's accountant is on leave",
        taglineZh: "\u5723\u8BDE\u8001\u4EBA\u7684\u4F1A\u8BA1\u8BF7\u5047\u4E86",
        rules: [
          "Read it on the TV",
          "Tap the answer before your rival",
          "No calculator, no fingers"
        ],
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u9898\u76EE",
          "\u6BD4\u5BF9\u624B\u66F4\u5FEB\u70B9\u7B54\u6848",
          "\u4E0D\u80FD\u7528\u8BA1\u7B97\u673A\uFF0C\u4E0D\u80FD\u6570\u624B\u6307"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "competitive",
          "seated"
        ],
        options: {
          rounds: 5,
          seconds: 10
        },
        content: [
          {
            q: "18 + 27 = ?",
            options: [
              "43",
              "46",
              "55",
              "45"
            ],
            answer: 3
          },
          {
            q: "8 \xD7 9 = ?",
            options: [
              "72",
              "73",
              "82",
              "70"
            ],
            answer: 0
          },
          {
            q: "88 - 39 = ?",
            options: [
              "49",
              "47",
              "59",
              "50"
            ],
            answer: 0
          },
          {
            q: "7 \xD7 12 = ?",
            options: [
              "82",
              "84",
              "85",
              "94"
            ],
            answer: 1
          },
          {
            q: "56 + 38 = ?",
            options: [
              "92",
              "104",
              "95",
              "94"
            ],
            answer: 3
          },
          {
            q: "120 - 45 = ?",
            options: [
              "75",
              "73",
              "76",
              "85"
            ],
            answer: 0
          },
          {
            q: "6 \xD7 16 = ?",
            options: [
              "96",
              "97",
              "106",
              "94"
            ],
            answer: 0
          },
          {
            q: "99 + 88 = ?",
            options: [
              "187",
              "197",
              "188",
              "185"
            ],
            answer: 0
          },
          {
            q: "144 \xF7 12 = ?",
            options: [
              "10",
              "12",
              "13",
              "22"
            ],
            answer: 1
          },
          {
            q: "15 \xD7 8 = ?",
            options: [
              "130",
              "120",
              "121",
              "118"
            ],
            answer: 1
          },
          {
            q: "200 - 68 = ?",
            options: [
              "142",
              "132",
              "133",
              "130"
            ],
            answer: 1
          },
          {
            q: "13 \xD7 5 = ?",
            options: [
              "65",
              "66",
              "63",
              "75"
            ],
            answer: 0
          },
          {
            q: "84 \xF7 7 = ?",
            options: [
              "22",
              "13",
              "12",
              "10"
            ],
            answer: 2
          },
          {
            q: "35 + 68 = ?",
            options: [
              "103",
              "113",
              "101",
              "104"
            ],
            answer: 0
          },
          {
            q: "43 + 88 = ?",
            options: [
              "129",
              "132",
              "141",
              "131"
            ],
            answer: 3
          },
          {
            q: "82 + 29 = ?",
            options: [
              "121",
              "109",
              "111",
              "112"
            ],
            answer: 2
          },
          {
            q: "60 + 73 = ?",
            options: [
              "133",
              "134",
              "143",
              "131"
            ],
            answer: 0
          },
          {
            q: "87 + 21 = ?",
            options: [
              "118",
              "106",
              "109",
              "108"
            ],
            answer: 3
          },
          {
            q: "14 + 73 = ?",
            options: [
              "87",
              "97",
              "85",
              "88"
            ],
            answer: 0
          },
          {
            q: "103 - 48 = ?",
            options: [
              "65",
              "55",
              "56",
              "53"
            ],
            answer: 1
          },
          {
            q: "99 - 25 = ?",
            options: [
              "72",
              "75",
              "84",
              "74"
            ],
            answer: 3
          },
          {
            q: "130 - 47 = ?",
            options: [
              "93",
              "81",
              "84",
              "83"
            ],
            answer: 3
          },
          {
            q: "140 - 43 = ?",
            options: [
              "97",
              "95",
              "98",
              "107"
            ],
            answer: 0
          },
          {
            q: "9 \xD7 14 = ?",
            options: [
              "136",
              "127",
              "126",
              "124"
            ],
            answer: 2
          },
          {
            q: "7 \xD7 14 = ?",
            options: [
              "98",
              "99",
              "108",
              "96"
            ],
            answer: 0
          },
          {
            q: "9 \xD7 12 = ?",
            options: [
              "108",
              "106",
              "109",
              "118"
            ],
            answer: 0
          },
          {
            q: "6 \xD7 14 = ?",
            options: [
              "84",
              "94",
              "82",
              "85"
            ],
            answer: 0
          }
        ],
        minutes: 2,
        ready: true,
        cat: "quiz"
      },
      {
        id: "duel-colour-trap",
        name: "Christmas Light Trap",
        nameZh: "\u5723\u8BDE\u706F\u989C\u8272\u9677\u9631",
        type: "choice",
        icon: "\u{1F6A5}",
        tagline: "Your eyes say one thing, your brain another",
        taglineZh: "\u773C\u775B\u8BF4\u4E00\u5957\uFF0C\u8111\u888B\u8BF4\u4E00\u5957",
        rules: [
          "Look at the squares and the word",
          "Read carefully what it asks",
          "Tap the right colour first"
        ],
        rulesZh: [
          "\u770B\u65B9\u5757\u548C\u6587\u5B57",
          "\u770B\u6E05\u695A\u9898\u76EE\u95EE\u4EC0\u4E48",
          "\u5148\u70B9\u5BF9\u989C\u8272\u7684\u8D62"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "competitive",
          "seated"
        ],
        options: {
          rounds: 5,
          seconds: 7
        },
        content: [
          {
            q: "\u{1F7E5} \u{1F7E5}  GREEN \u7EFF  \u{1F7E5} \u{1F7E5}\nTap the colour of the SQUARES\n\u70B9\u65B9\u5757\u7684\u989C\u8272",
            options: [
              "Red\n\u7EA2",
              "Green\n\u7EFF",
              "Blue\n\u84DD",
              "Yellow\n\u9EC4"
            ],
            answer: 0
          },
          {
            q: "\u{1F7E5} \u{1F7E5}  GREEN \u7EFF  \u{1F7E5} \u{1F7E5}\nTap the WORD you read\n\u70B9\u6587\u5B57\u5199\u7684\u989C\u8272",
            options: [
              "Red\n\u7EA2",
              "Green\n\u7EFF",
              "Blue\n\u84DD",
              "Yellow\n\u9EC4"
            ],
            answer: 1
          },
          {
            q: "\u{1F7E5} \u{1F7E5}  BLUE \u84DD  \u{1F7E5} \u{1F7E5}\nTap the colour of the SQUARES\n\u70B9\u65B9\u5757\u7684\u989C\u8272",
            options: [
              "Red\n\u7EA2",
              "Green\n\u7EFF",
              "Blue\n\u84DD",
              "Yellow\n\u9EC4"
            ],
            answer: 0
          },
          {
            q: "\u{1F7E5} \u{1F7E5}  BLUE \u84DD  \u{1F7E5} \u{1F7E5}\nTap the WORD you read\n\u70B9\u6587\u5B57\u5199\u7684\u989C\u8272",
            options: [
              "Red\n\u7EA2",
              "Green\n\u7EFF",
              "Blue\n\u84DD",
              "Yellow\n\u9EC4"
            ],
            answer: 2
          },
          {
            q: "\u{1F7E5} \u{1F7E5}  YELLOW \u9EC4  \u{1F7E5} \u{1F7E5}\nTap the colour of the SQUARES\n\u70B9\u65B9\u5757\u7684\u989C\u8272",
            options: [
              "Red\n\u7EA2",
              "Green\n\u7EFF",
              "Blue\n\u84DD",
              "Yellow\n\u9EC4"
            ],
            answer: 0
          },
          {
            q: "\u{1F7E5} \u{1F7E5}  YELLOW \u9EC4  \u{1F7E5} \u{1F7E5}\nTap the WORD you read\n\u70B9\u6587\u5B57\u5199\u7684\u989C\u8272",
            options: [
              "Red\n\u7EA2",
              "Green\n\u7EFF",
              "Blue\n\u84DD",
              "Yellow\n\u9EC4"
            ],
            answer: 3
          },
          {
            q: "\u{1F7E9} \u{1F7E9}  RED \u7EA2  \u{1F7E9} \u{1F7E9}\nTap the colour of the SQUARES\n\u70B9\u65B9\u5757\u7684\u989C\u8272",
            options: [
              "Red\n\u7EA2",
              "Green\n\u7EFF",
              "Blue\n\u84DD",
              "Yellow\n\u9EC4"
            ],
            answer: 1
          },
          {
            q: "\u{1F7E9} \u{1F7E9}  RED \u7EA2  \u{1F7E9} \u{1F7E9}\nTap the WORD you read\n\u70B9\u6587\u5B57\u5199\u7684\u989C\u8272",
            options: [
              "Red\n\u7EA2",
              "Green\n\u7EFF",
              "Blue\n\u84DD",
              "Yellow\n\u9EC4"
            ],
            answer: 0
          },
          {
            q: "\u{1F7E9} \u{1F7E9}  BLUE \u84DD  \u{1F7E9} \u{1F7E9}\nTap the colour of the SQUARES\n\u70B9\u65B9\u5757\u7684\u989C\u8272",
            options: [
              "Red\n\u7EA2",
              "Green\n\u7EFF",
              "Blue\n\u84DD",
              "Yellow\n\u9EC4"
            ],
            answer: 1
          },
          {
            q: "\u{1F7E9} \u{1F7E9}  BLUE \u84DD  \u{1F7E9} \u{1F7E9}\nTap the WORD you read\n\u70B9\u6587\u5B57\u5199\u7684\u989C\u8272",
            options: [
              "Red\n\u7EA2",
              "Green\n\u7EFF",
              "Blue\n\u84DD",
              "Yellow\n\u9EC4"
            ],
            answer: 2
          },
          {
            q: "\u{1F7E9} \u{1F7E9}  YELLOW \u9EC4  \u{1F7E9} \u{1F7E9}\nTap the colour of the SQUARES\n\u70B9\u65B9\u5757\u7684\u989C\u8272",
            options: [
              "Red\n\u7EA2",
              "Green\n\u7EFF",
              "Blue\n\u84DD",
              "Yellow\n\u9EC4"
            ],
            answer: 1
          },
          {
            q: "\u{1F7E9} \u{1F7E9}  YELLOW \u9EC4  \u{1F7E9} \u{1F7E9}\nTap the WORD you read\n\u70B9\u6587\u5B57\u5199\u7684\u989C\u8272",
            options: [
              "Red\n\u7EA2",
              "Green\n\u7EFF",
              "Blue\n\u84DD",
              "Yellow\n\u9EC4"
            ],
            answer: 3
          },
          {
            q: "\u{1F7E6} \u{1F7E6}  RED \u7EA2  \u{1F7E6} \u{1F7E6}\nTap the colour of the SQUARES\n\u70B9\u65B9\u5757\u7684\u989C\u8272",
            options: [
              "Red\n\u7EA2",
              "Green\n\u7EFF",
              "Blue\n\u84DD",
              "Yellow\n\u9EC4"
            ],
            answer: 2
          },
          {
            q: "\u{1F7E6} \u{1F7E6}  RED \u7EA2  \u{1F7E6} \u{1F7E6}\nTap the WORD you read\n\u70B9\u6587\u5B57\u5199\u7684\u989C\u8272",
            options: [
              "Red\n\u7EA2",
              "Green\n\u7EFF",
              "Blue\n\u84DD",
              "Yellow\n\u9EC4"
            ],
            answer: 0
          },
          {
            q: "\u{1F7E6} \u{1F7E6}  GREEN \u7EFF  \u{1F7E6} \u{1F7E6}\nTap the colour of the SQUARES\n\u70B9\u65B9\u5757\u7684\u989C\u8272",
            options: [
              "Red\n\u7EA2",
              "Green\n\u7EFF",
              "Blue\n\u84DD",
              "Yellow\n\u9EC4"
            ],
            answer: 2
          },
          {
            q: "\u{1F7E6} \u{1F7E6}  GREEN \u7EFF  \u{1F7E6} \u{1F7E6}\nTap the WORD you read\n\u70B9\u6587\u5B57\u5199\u7684\u989C\u8272",
            options: [
              "Red\n\u7EA2",
              "Green\n\u7EFF",
              "Blue\n\u84DD",
              "Yellow\n\u9EC4"
            ],
            answer: 1
          },
          {
            q: "\u{1F7E6} \u{1F7E6}  YELLOW \u9EC4  \u{1F7E6} \u{1F7E6}\nTap the colour of the SQUARES\n\u70B9\u65B9\u5757\u7684\u989C\u8272",
            options: [
              "Red\n\u7EA2",
              "Green\n\u7EFF",
              "Blue\n\u84DD",
              "Yellow\n\u9EC4"
            ],
            answer: 2
          },
          {
            q: "\u{1F7E6} \u{1F7E6}  YELLOW \u9EC4  \u{1F7E6} \u{1F7E6}\nTap the WORD you read\n\u70B9\u6587\u5B57\u5199\u7684\u989C\u8272",
            options: [
              "Red\n\u7EA2",
              "Green\n\u7EFF",
              "Blue\n\u84DD",
              "Yellow\n\u9EC4"
            ],
            answer: 3
          },
          {
            q: "\u{1F7E8} \u{1F7E8}  RED \u7EA2  \u{1F7E8} \u{1F7E8}\nTap the colour of the SQUARES\n\u70B9\u65B9\u5757\u7684\u989C\u8272",
            options: [
              "Red\n\u7EA2",
              "Green\n\u7EFF",
              "Blue\n\u84DD",
              "Yellow\n\u9EC4"
            ],
            answer: 3
          },
          {
            q: "\u{1F7E8} \u{1F7E8}  RED \u7EA2  \u{1F7E8} \u{1F7E8}\nTap the WORD you read\n\u70B9\u6587\u5B57\u5199\u7684\u989C\u8272",
            options: [
              "Red\n\u7EA2",
              "Green\n\u7EFF",
              "Blue\n\u84DD",
              "Yellow\n\u9EC4"
            ],
            answer: 0
          },
          {
            q: "\u{1F7E8} \u{1F7E8}  GREEN \u7EFF  \u{1F7E8} \u{1F7E8}\nTap the colour of the SQUARES\n\u70B9\u65B9\u5757\u7684\u989C\u8272",
            options: [
              "Red\n\u7EA2",
              "Green\n\u7EFF",
              "Blue\n\u84DD",
              "Yellow\n\u9EC4"
            ],
            answer: 3
          },
          {
            q: "\u{1F7E8} \u{1F7E8}  GREEN \u7EFF  \u{1F7E8} \u{1F7E8}\nTap the WORD you read\n\u70B9\u6587\u5B57\u5199\u7684\u989C\u8272",
            options: [
              "Red\n\u7EA2",
              "Green\n\u7EFF",
              "Blue\n\u84DD",
              "Yellow\n\u9EC4"
            ],
            answer: 1
          },
          {
            q: "\u{1F7E8} \u{1F7E8}  BLUE \u84DD  \u{1F7E8} \u{1F7E8}\nTap the colour of the SQUARES\n\u70B9\u65B9\u5757\u7684\u989C\u8272",
            options: [
              "Red\n\u7EA2",
              "Green\n\u7EFF",
              "Blue\n\u84DD",
              "Yellow\n\u9EC4"
            ],
            answer: 3
          },
          {
            q: "\u{1F7E8} \u{1F7E8}  BLUE \u84DD  \u{1F7E8} \u{1F7E8}\nTap the WORD you read\n\u70B9\u6587\u5B57\u5199\u7684\u989C\u8272",
            options: [
              "Red\n\u7EA2",
              "Green\n\u7EFF",
              "Blue\n\u84DD",
              "Yellow\n\u9EC4"
            ],
            answer: 2
          }
        ],
        minutes: 2,
        ready: true,
        cat: "quiz"
      },
      {
        id: "duel-opposite-santa",
        name: "Opposite Santa",
        nameZh: "\u53CD\u8BDD\u5723\u8BDE\u8001\u4EBA",
        type: "choice",
        icon: "\u{1F643}",
        tagline: "He means the opposite of everything",
        taglineZh: "\u4ED6\u8BF4\u4EC0\u4E48\u90FD\u662F\u53CD\u7684",
        rules: [
          "Santa says a word",
          "Tap the opposite",
          "Fastest right answer wins"
        ],
        rulesZh: [
          "\u5723\u8BDE\u8001\u4EBA\u8BF4\u4E00\u4E2A\u8BCD",
          "\u70B9\u76F8\u53CD\u7684\u610F\u601D",
          "\u6700\u5FEB\u7B54\u5BF9\u7684\u8D62"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "easy",
          "calm",
          "seated"
        ],
        options: {
          rounds: 5,
          seconds: 8
        },
        content: [
          {
            q: "HOT \u70ED",
            options: [
              "Cold\n\u51B7",
              "Warm\n\u6696",
              "Sunny\n\u6674",
              "Spicy\n\u8FA3"
            ],
            answer: 0
          },
          {
            q: "NAUGHTY \u987D\u76AE",
            options: [
              "Clever\n\u806A\u660E",
              "Small\n\u5C0F",
              "Noisy\n\u5435",
              "Nice\n\u4E56"
            ],
            answer: 3
          },
          {
            q: "EXPENSIVE \u8D35",
            options: [
              "Rich\n\u6709\u94B1",
              "New\n\u65B0",
              "Pretty\n\u6F02\u4EAE",
              "Cheap\n\u4FBF\u5B9C"
            ],
            answer: 3
          },
          {
            q: "UPSTAIRS \u697C\u4E0A",
            options: [
              "Behind\n\u540E\u9762",
              "Downstairs\n\u697C\u4E0B",
              "Outside\n\u5916\u9762",
              "Beside\n\u65C1\u8FB9"
            ],
            answer: 1
          },
          {
            q: "LATE \u8FDF\u5230",
            options: [
              "Slow\n\u6162",
              "Early\n\u65E9\u5230",
              "Busy\n\u5FD9",
              "Tired\n\u7D2F"
            ],
            answer: 1
          },
          {
            q: "LOSE \u8F93",
            options: [
              "Give\n\u7ED9",
              "Find\n\u627E\u5230",
              "Win\n\u8D62",
              "Play\n\u73A9"
            ],
            answer: 2
          },
          {
            q: "GIVE \u7ED9",
            options: [
              "Share\n\u5206",
              "Take\n\u62FF",
              "Wrap\n\u5305",
              "Buy\n\u4E70"
            ],
            answer: 1
          },
          {
            q: "FULL \u9971",
            options: [
              "Thirsty\n\u6E34",
              "Sleepy\n\u56F0",
              "Hungry\n\u997F",
              "Fat\n\u80D6"
            ],
            answer: 2
          },
          {
            q: "OPEN \u5F00",
            options: [
              "Close\n\u5173",
              "Break\n\u7834",
              "Pull\n\u62C9",
              "Push\n\u63A8"
            ],
            answer: 0
          },
          {
            q: "SALTY \u54B8",
            options: [
              "Oily\n\u6CB9",
              "Bitter\n\u82E6",
              "Sweet\n\u751C",
              "Sour\n\u9178"
            ],
            answer: 2
          },
          {
            q: "LEAVE \u79BB\u5F00",
            options: [
              "Run\n\u8DD1",
              "Wait\n\u7B49",
              "Drive\n\u5F00\u8F66",
              "Arrive\n\u5230\u8FBE"
            ],
            answer: 3
          },
          {
            q: "LAUGH \u7B11",
            options: [
              "Talk\n\u8BF4",
              "Smile\n\u5FAE\u7B11",
              "Cry\n\u54ED",
              "Sing\n\u5531"
            ],
            answer: 2
          },
          {
            q: "FORGET \u5FD8\u8BB0",
            options: [
              "Lose\n\u4E22",
              "Think\n\u60F3",
              "Remember\n\u8BB0\u5F97",
              "Learn\n\u5B66"
            ],
            answer: 2
          },
          {
            q: "BORROW \u501F\u6765",
            options: [
              "Ask\n\u95EE",
              "Return\n\u8FD8",
              "Keep\n\u7559",
              "Buy\n\u4E70"
            ],
            answer: 1
          },
          {
            q: "NOISY \u5435",
            options: [
              "Crowded\n\u62E5\u6324",
              "Quiet\n\u5B89\u9759",
              "Loud\n\u5927\u58F0",
              "Busy\n\u5FD9"
            ],
            answer: 1
          },
          {
            q: "THICK \u539A",
            options: [
              "Wide\n\u5BBD",
              "Thin\n\u8584",
              "Heavy\n\u91CD",
              "Big\n\u5927"
            ],
            answer: 1
          },
          {
            q: "BRAVE \u52C7\u6562",
            options: [
              "Shy\n\u5BB3\u7F9E",
              "Scared\n\u5BB3\u6015",
              "Kind\n\u5584\u826F",
              "Strong\n\u5F3A"
            ],
            answer: 1
          },
          {
            q: "WET \u6E7F",
            options: [
              "Soft\n\u8F6F",
              "Dry\n\u5E72",
              "Cold\n\u51B7",
              "Dirty\n\u810F"
            ],
            answer: 1
          },
          {
            q: "LIGHT \u8F7B",
            options: [
              "Fast\n\u5FEB",
              "Dark\n\u6697",
              "Heavy\n\u91CD",
              "Small\n\u5C0F"
            ],
            answer: 2
          },
          {
            q: "CLEAN \u5E72\u51C0",
            options: [
              "Dirty\n\u810F",
              "Wet\n\u6E7F",
              "Neat\n\u6574\u9F50",
              "New\n\u65B0"
            ],
            answer: 0
          },
          {
            q: "YOUNG \u5E74\u8F7B",
            options: [
              "Slow\n\u6162",
              "Small\n\u5C0F",
              "Old\n\u8001",
              "Tall\n\u9AD8"
            ],
            answer: 2
          },
          {
            q: "LEFT \u5DE6",
            options: [
              "Up\n\u4E0A",
              "Right\n\u53F3",
              "Down\n\u4E0B",
              "Behind\n\u540E"
            ],
            answer: 1
          },
          {
            q: "FIRST \u7B2C\u4E00",
            options: [
              "Next\n\u4E0B\u4E00\u4E2A",
              "Middle\n\u4E2D\u95F4",
              "Second\n\u7B2C\u4E8C",
              "Last\n\u6700\u540E"
            ],
            answer: 3
          },
          {
            q: "BEFORE \u4E4B\u524D",
            options: [
              "Early\n\u65E9",
              "After\n\u4E4B\u540E",
              "Now\n\u73B0\u5728",
              "During\n\u671F\u95F4"
            ],
            answer: 1
          },
          {
            q: "EMPTY \u7A7A",
            options: [
              "Full\n\u6EE1",
              "Light\n\u8F7B",
              "Open\n\u5F00",
              "Big\n\u5927"
            ],
            answer: 0
          }
        ],
        minutes: 2,
        ready: true,
        cat: "quiz"
      },
      {
        id: "duel-fatter-ang-pow",
        name: "Santa's Fatter Ang Pow",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u54EA\u5305\u6BD4\u8F83\u591A",
        type: "choice",
        icon: "\u{1F9E7}",
        tagline: "Santa has two ang pows, one is better",
        taglineZh: "\u5723\u8BDE\u8001\u4EBA\u6709\u4E24\u4E2A\u7EA2\u5305\uFF0C\u4E00\u4E2A\u6BD4\u8F83\u591A",
        rules: [
          "Two ang pows appear on the TV",
          "Work out which one has more",
          "Tap it before your rival"
        ],
        rulesZh: [
          "\u7535\u89C6\u51FA\u73B0\u4E24\u4E2A\u7EA2\u5305",
          "\u7B97\u51FA\u54EA\u4E2A\u6BD4\u8F83\u591A",
          "\u6BD4\u5BF9\u624B\u66F4\u5FEB\u70B9"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "competitive",
          "seated",
          "money"
        ],
        options: {
          rounds: 5,
          seconds: 10
        },
        content: [
          {
            q: "3 \xD7 RM8 or 2 \xD7 RM13?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "3 \xD7 RM8",
              "2 \xD7 RM13"
            ],
            answer: 1
          },
          {
            q: "5 \xD7 RM10 or 6 \xD7 RM8?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "5 \xD7 RM10",
              "6 \xD7 RM8"
            ],
            answer: 0
          },
          {
            q: "4 \xD7 RM20 or 88 \xD7 RM1?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "4 \xD7 RM20",
              "88 \xD7 RM1"
            ],
            answer: 1
          },
          {
            q: "7 \xD7 RM5 or 3 \xD7 RM12?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "7 \xD7 RM5",
              "3 \xD7 RM12"
            ],
            answer: 1
          },
          {
            q: "2 \xD7 RM50 or 9 \xD7 RM10?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "2 \xD7 RM50",
              "9 \xD7 RM10"
            ],
            answer: 0
          },
          {
            q: "12 \xD7 RM2 or 5 \xD7 RM5?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "12 \xD7 RM2",
              "5 \xD7 RM5"
            ],
            answer: 1
          },
          {
            q: "6 \xD7 RM6 or 4 \xD7 RM8?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "6 \xD7 RM6",
              "4 \xD7 RM8"
            ],
            answer: 0
          },
          {
            q: "10 \xD7 RM8 or 4 \xD7 RM18?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "10 \xD7 RM8",
              "4 \xD7 RM18"
            ],
            answer: 0
          },
          {
            q: "3 \xD7 RM28 or 2 \xD7 RM38?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "3 \xD7 RM28",
              "2 \xD7 RM38"
            ],
            answer: 0
          },
          {
            q: "11 \xD7 RM5 or 6 \xD7 RM10?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "11 \xD7 RM5",
              "6 \xD7 RM10"
            ],
            answer: 1
          },
          {
            q: "8 \xD7 RM8 or 5 \xD7 RM12?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "8 \xD7 RM8",
              "5 \xD7 RM12"
            ],
            answer: 0
          },
          {
            q: "1 \xD7 RM100 or 13 \xD7 RM8?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "1 \xD7 RM100",
              "13 \xD7 RM8"
            ],
            answer: 1
          },
          {
            q: "20 \xD7 RM3 or 3 \xD7 RM18?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "20 \xD7 RM3",
              "3 \xD7 RM18"
            ],
            answer: 0
          },
          {
            q: "15 \xD7 RM2 or 4 \xD7 RM8?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "15 \xD7 RM2",
              "4 \xD7 RM8"
            ],
            answer: 1
          },
          {
            q: "9 \xD7 RM9 or 4 \xD7 RM20?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "9 \xD7 RM9",
              "4 \xD7 RM20"
            ],
            answer: 0
          },
          {
            q: "7 \xD7 RM7 or 5 \xD7 RM10?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "7 \xD7 RM7",
              "5 \xD7 RM10"
            ],
            answer: 1
          },
          {
            q: "6 \xD7 RM15 or 3 \xD7 RM28?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "6 \xD7 RM15",
              "3 \xD7 RM28"
            ],
            answer: 0
          },
          {
            q: "18 \xD7 RM5 or 88 \xD7 RM1?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "18 \xD7 RM5",
              "88 \xD7 RM1"
            ],
            answer: 0
          },
          {
            q: "4 \xD7 RM16 or 7 \xD7 RM9?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "4 \xD7 RM16",
              "7 \xD7 RM9"
            ],
            answer: 0
          },
          {
            q: "2 \xD7 RM45 or 8 \xD7 RM11?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "2 \xD7 RM45",
              "8 \xD7 RM11"
            ],
            answer: 0
          },
          {
            q: "5 \xD7 RM18 or 4 \xD7 RM23?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "5 \xD7 RM18",
              "4 \xD7 RM23"
            ],
            answer: 1
          },
          {
            q: "3 \xD7 RM33 or 2 \xD7 RM48?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "3 \xD7 RM33",
              "2 \xD7 RM48"
            ],
            answer: 0
          },
          {
            q: "14 \xD7 RM5 or 9 \xD7 RM8?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "14 \xD7 RM5",
              "9 \xD7 RM8"
            ],
            answer: 1
          },
          {
            q: "6 \xD7 RM11 or 4 \xD7 RM17?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "6 \xD7 RM11",
              "4 \xD7 RM17"
            ],
            answer: 1
          },
          {
            q: "25 \xD7 RM4 or 3 \xD7 RM36?\n\u54EA\u4E2A\u6BD4\u8F83\u591A\uFF1F",
            options: [
              "25 \xD7 RM4",
              "3 \xD7 RM36"
            ],
            answer: 1
          }
        ],
        minutes: 2,
        ready: true,
        cat: "quiz"
      },
      {
        id: "duel-idiom-duel",
        name: "Snowy Idiom Duel",
        nameZh: "\u96EA\u82B1\u6210\u8BED\u5BF9\u51B3",
        type: "choice",
        icon: "\u{1F4DC}",
        tagline: "The snow covered one character",
        taglineZh: "\u96EA\u82B1\u76D6\u4F4F\u4E86\u4E00\u4E2A\u5B57",
        rules: [
          "One character is missing",
          "Tap the right character first",
          "Most points wins"
        ],
        rulesZh: [
          "\u6210\u8BED\u5C11\u4E86\u4E00\u4E2A\u5B57",
          "\u5148\u70B9\u5BF9\u90A3\u4E2A\u5B57",
          "\u6700\u9AD8\u5206\u7684\u8D62"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "competitive",
          "seated",
          "chinese"
        ],
        options: {
          rounds: 5,
          seconds: 10
        },
        content: [
          {
            q: "\u5BF9\u725B\u5F39 _",
            options: [
              "\u7434",
              "\u60C5",
              "\u5899",
              "\u94B1"
            ],
            answer: 0
          },
          {
            q: "\u96EA\u4E2D\u9001 _",
            options: [
              "\u5355",
              "\u7CD6",
              "\u6C64",
              "\u70AD"
            ],
            answer: 3
          },
          {
            q: "\u5E74\u5E74\u6709 _",
            options: [
              "\u9C7C",
              "\u96E8",
              "\u7389",
              "\u4F59"
            ],
            answer: 3
          },
          {
            q: "\u9A6C\u5230\u6210 _",
            options: [
              "\u5BAB",
              "\u529F",
              "\u5DE5",
              "\u516C"
            ],
            answer: 1
          },
          {
            q: "\u5B88\u682A\u5F85 _",
            options: [
              "\u9E7F",
              "\u5154",
              "\u9E1F",
              "\u864E"
            ],
            answer: 1
          },
          {
            q: "\u753B\u9F99\u70B9 _",
            options: [
              "\u6E05",
              "\u7CBE",
              "\u775B",
              "\u6674"
            ],
            answer: 2
          },
          {
            q: "\u534A\u9014\u800C _",
            options: [
              "\u98DE",
              "\u5E9F",
              "\u8D39",
              "\u80A5"
            ],
            answer: 1
          },
          {
            q: "\u6D25\u6D25\u6709 _",
            options: [
              "\u4F4D",
              "\u672A",
              "\u5473",
              "\u5582"
            ],
            answer: 2
          },
          {
            q: "\u4E5D\u725B\u4E00 _",
            options: [
              "\u6BDB",
              "\u5192",
              "\u5E3D",
              "\u732B"
            ],
            answer: 0
          },
          {
            q: "\u4E00\u9E23\u60CA _",
            options: [
              "\u9E1F",
              "\u795E",
              "\u4EBA",
              "\u5929"
            ],
            answer: 2
          },
          {
            q: "\u81EA\u76F8\u77DB _",
            options: [
              "\u987F",
              "\u7096",
              "\u5428",
              "\u76FE"
            ],
            answer: 3
          },
          {
            q: "\u4E95\u5E95\u4E4B _",
            options: [
              "\u54C7",
              "\u74DC",
              "\u86D9",
              "\u5A03"
            ],
            answer: 2
          },
          {
            q: "\u606D\u559C\u53D1 _",
            options: [
              "\u624D",
              "\u5F69",
              "\u8D22",
              "\u83DC"
            ],
            answer: 2
          },
          {
            q: "\u72D0\u5047\u864E _",
            options: [
              "\u56F4",
              "\u5A01",
              "\u4F4D",
              "\u4E3A"
            ],
            answer: 1
          },
          {
            q: "\u4E00\u5FC3\u4E00 _",
            options: [
              "\u6613",
              "\u610F",
              "\u4E49",
              "\u827A"
            ],
            answer: 1
          },
          {
            q: "\u4EBA\u5C71\u4EBA _",
            options: [
              "\u6C5F",
              "\u6D77",
              "\u6CB3",
              "\u6E56"
            ],
            answer: 1
          },
          {
            q: "\u4E94\u989C\u516D _",
            options: [
              "\u82B1",
              "\u8272",
              "\u6837",
              "\u5F69"
            ],
            answer: 1
          },
          {
            q: "\u4E09\u5FC3\u4E8C _",
            options: [
              "\u4EBF",
              "\u610F",
              "\u4E49",
              "\u5FC6"
            ],
            answer: 1
          },
          {
            q: "\u4E03\u4E0A\u516B _",
            options: [
              "\u8DCC",
              "\u4E0A",
              "\u4E0B",
              "\u843D"
            ],
            answer: 2
          },
          {
            q: "\u864E\u5934\u86C7 _",
            options: [
              "\u5C3E",
              "\u76AE",
              "\u8EAB",
              "\u811A"
            ],
            answer: 0
          },
          {
            q: "\u753B\u86C7\u6DFB _",
            options: [
              "\u5C3E",
              "\u624B",
              "\u8DB3",
              "\u5934"
            ],
            answer: 2
          },
          {
            q: "\u4EA1\u7F8A\u8865 _",
            options: [
              "\u52B3",
              "\u7262",
              "\u5899",
              "\u6D1E"
            ],
            answer: 1
          },
          {
            q: "\u676F\u5F13\u86C7 _",
            options: [
              "\u97F3",
              "\u5370",
              "\u5F62",
              "\u5F71"
            ],
            answer: 3
          },
          {
            q: "\u9E21\u98DE\u72D7 _",
            options: [
              "\u5420",
              "\u8DF3",
              "\u53EB",
              "\u8DD1"
            ],
            answer: 1
          },
          {
            q: "\u7B11\u91CC\u85CF _",
            options: [
              "\u5200",
              "\u5251",
              "\u9488",
              "\u67AA"
            ],
            answer: 0
          },
          {
            q: "\u6B65\u6B65\u9AD8 _",
            options: [
              "\u58F0",
              "\u6DF1",
              "\u751F",
              "\u5347"
            ],
            answer: 3
          }
        ],
        minutes: 2,
        ready: true,
        cat: "words"
      },
      {
        id: "duel-blitz",
        name: "Ten-Second Sleigh Quiz",
        nameZh: "\u96EA\u6A47\u5FEB\u95EE\u5FEB\u7B54",
        type: "choice",
        icon: "\u26A1",
        tagline: "Answer before the sleigh takes off",
        taglineZh: "\u96EA\u6A47\u8D77\u98DE\u524D\u5FEB\u56DE\u7B54",
        rules: [
          "Read it on the TV",
          "Tap the answer before your rival",
          "Wrong answers cost you the round"
        ],
        rulesZh: [
          "\u770B\u7535\u89C6\u4E0A\u7684\u9898\u76EE",
          "\u6BD4\u5BF9\u624B\u66F4\u5FEB\u70B9\u7B54\u6848",
          "\u7B54\u9519\u5C31\u8F93\u8FD9\u5C40"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "easy",
          "calm",
          "seated"
        ],
        options: {
          rounds: 5,
          seconds: 6
        },
        content: [
          {
            q: "Rudolph has a red nose\n\u9C81\u9053\u592B\u6709\u7EA2\u9F3B\u5B50",
            options: [
              "True\n\u5BF9",
              "False\n\u9519"
            ],
            answer: 0
          },
          {
            q: "Boxing Day is before Christmas\n\u8282\u793C\u65E5\u5728\u5723\u8BDE\u8282\u4E4B\u524D",
            options: [
              "True\n\u5BF9",
              "False\n\u9519"
            ],
            answer: 1
          },
          {
            q: "A mahjong game normally needs four players\n\u6253\u9EBB\u5C06\u901A\u5E38\u8981\u56DB\u4E2A\u4EBA",
            options: [
              "True\n\u5BF9",
              "False\n\u9519"
            ],
            answer: 0
          },
          {
            q: "There is a cat in the Chinese zodiac\n\u5341\u4E8C\u751F\u8096\u91CC\u6709\u732B",
            options: [
              "True\n\u5BF9",
              "False\n\u9519"
            ],
            answer: 1
          },
          {
            q: "Christmas is always on 25 December\n\u5723\u8BDE\u8282\u4E00\u5B9A\u662F 12 \u6708 25 \u65E5",
            options: [
              "True\n\u5BF9",
              "False\n\u9519"
            ],
            answer: 0
          },
          {
            q: "Chinese New Year is always on 1 February\n\u519C\u5386\u65B0\u5E74\u4E00\u5B9A\u662F 2 \u6708 1 \u65E5",
            options: [
              "True\n\u5BF9",
              "False\n\u9519"
            ],
            answer: 1
          },
          {
            q: "Teh-O has milk\nTeh-O \u6709\u52A0\u5976",
            options: [
              "True\n\u5BF9",
              "False\n\u9519"
            ],
            answer: 1
          },
          {
            q: "Bak kut teh has tea leaves in the soup\n\u8089\u9AA8\u8336\u7684\u6C64\u91CC\u6709\u8336\u53F6",
            options: [
              "True\n\u5BF9",
              "False\n\u9519"
            ],
            answer: 1
          },
          {
            q: "Malaysia has 13 states\n\u9A6C\u6765\u897F\u4E9A\u6709 13 \u4E2A\u5DDE",
            options: [
              "True\n\u5BF9",
              "False\n\u9519"
            ],
            answer: 0
          },
          {
            q: "A year has 52 weeks and a bit\n\u4E00\u5E74\u6709 52 \u4E2A\u661F\u671F\u591A\u4E00\u70B9",
            options: [
              "True\n\u5BF9",
              "False\n\u9519"
            ],
            answer: 0
          },
          {
            q: "Santa's sleigh is pulled by horses\n\u5723\u8BDE\u8001\u4EBA\u7684\u96EA\u6A47\u7531\u9A6C\u62C9",
            options: [
              "True\n\u5BF9",
              "False\n\u9519"
            ],
            answer: 1
          },
          {
            q: "The Petronas Twin Towers have a bridge between them\n\u53CC\u5CF0\u5854\u4E4B\u95F4\u6709\u4E00\u5EA7\u6865",
            options: [
              "True\n\u5BF9",
              "False\n\u9519"
            ],
            answer: 0
          },
          {
            q: "Snowmen are usually built in Penang\n\u69DF\u57CE\u5E38\u5E38\u5806\u96EA\u4EBA",
            options: [
              "True\n\u5BF9",
              "False\n\u9519"
            ],
            answer: 1
          },
          {
            q: "88 is an even number\n88 \u662F\u53CC\u6570",
            options: [
              "True\n\u5BF9",
              "False\n\u9519"
            ],
            answer: 0
          },
          {
            q: "A snowman is made of flour\n\u96EA\u4EBA\u662F\u7528\u9762\u7C89\u505A\u7684",
            options: [
              "True\n\u5BF9",
              "False\n\u9519"
            ],
            answer: 1
          },
          {
            q: "Tangyuan is eaten at the winter solstice\n\u51AC\u81F3\u5403\u6C64\u5706",
            options: [
              "True\n\u5BF9",
              "False\n\u9519"
            ],
            answer: 0
          },
          {
            q: "Mooncakes are for Christmas\n\u6708\u997C\u662F\u5723\u8BDE\u8282\u5403\u7684",
            options: [
              "True\n\u5BF9",
              "False\n\u9519"
            ],
            answer: 1
          },
          {
            q: "Rasam is a kind of kuih\nRasam \u662F\u4E00\u79CD\u7CD5\u70B9",
            options: [
              "True\n\u5BF9",
              "False\n\u9519"
            ],
            answer: 1
          },
          {
            q: "Santa usually wears red\n\u5723\u8BDE\u8001\u4EBA\u901A\u5E38\u7A7F\u7EA2\u8272",
            options: [
              "True\n\u5BF9",
              "False\n\u9519"
            ],
            answer: 0
          },
          {
            q: "Yee sang is tossed at Chinese New Year\n\u635E\u751F\u662F\u519C\u5386\u65B0\u5E74\u5403\u7684",
            options: [
              "True\n\u5BF9",
              "False\n\u9519"
            ],
            answer: 0
          },
          {
            q: "A dozen is ten\n\u4E00\u6253\u662F\u5341\u4E2A",
            options: [
              "True\n\u5BF9",
              "False\n\u9519"
            ],
            answer: 1
          },
          {
            q: "Penang is an island and part of the mainland too\n\u69DF\u57CE\u5DDE\u6709\u5C9B\u4E5F\u6709\u5927\u9646",
            options: [
              "True\n\u5BF9",
              "False\n\u9519"
            ],
            answer: 0
          },
          {
            q: "The Year of the Rat comes first in the zodiac\n\u9F20\u662F\u5341\u4E8C\u751F\u8096\u7B2C\u4E00",
            options: [
              "True\n\u5BF9",
              "False\n\u9519"
            ],
            answer: 0
          },
          {
            q: "Teh tarik means pulled tea\nTeh tarik \u662F\u62C9\u8336",
            options: [
              "True\n\u5BF9",
              "False\n\u9519"
            ],
            answer: 0
          },
          {
            q: "RM1 is 1,000 sen\nRM1 \u7B49\u4E8E 1000 \u4ED9",
            options: [
              "True\n\u5BF9",
              "False\n\u9519"
            ],
            answer: 1
          }
        ],
        minutes: 2,
        ready: true,
        cat: "quiz"
      },
      {
        id: "duel-sharp-eyes",
        name: "Elf Sharp Eyes",
        nameZh: "\u7CBE\u7075\u706B\u773C\u91D1\u775B",
        type: "choice",
        icon: "\u{1F441}\uFE0F",
        tagline: "One of the presents was packed wrong",
        taglineZh: "\u6709\u4E00\u4EFD\u793C\u7269\u5305\u9519\u4E86",
        rules: [
          "Four rows of things appear",
          "One row hides a different one",
          "Tap that row first"
        ],
        rulesZh: [
          "\u7535\u89C6\u51FA\u73B0\u56DB\u884C\u4E1C\u897F",
          "\u5176\u4E2D\u4E00\u884C\u85CF\u4E86\u4E0D\u540C\u7684",
          "\u5148\u70B9\u5BF9\u90A3\u884C\u7684\u8D62"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "competitive",
          "easy",
          "seated",
          "gifts"
        ],
        options: {
          rounds: 5,
          seconds: 12
        },
        content: [
          {
            q: "Which row has the odd one?\n\u54EA\u4E00\u884C\u6709\u4E0D\u540C\u7684\uFF1F\n1  \u{1F385}\u{1F385}\u{1F385}\u{1F385}\u{1F936}\u{1F385}\u{1F385}\u{1F385}\n2  \u{1F385}\u{1F385}\u{1F385}\u{1F385}\u{1F385}\u{1F385}\u{1F385}\u{1F385}\n3  \u{1F385}\u{1F385}\u{1F385}\u{1F385}\u{1F385}\u{1F385}\u{1F385}\u{1F385}\n4  \u{1F385}\u{1F385}\u{1F385}\u{1F385}\u{1F385}\u{1F385}\u{1F385}\u{1F385}",
            options: [
              "Row 1\n\u7B2C 1 \u884C",
              "Row 2\n\u7B2C 2 \u884C",
              "Row 3\n\u7B2C 3 \u884C",
              "Row 4\n\u7B2C 4 \u884C"
            ],
            answer: 0
          },
          {
            q: "Which row has the odd one?\n\u54EA\u4E00\u884C\u6709\u4E0D\u540C\u7684\uFF1F\n1  \u{1F34A}\u{1F34A}\u{1F34A}\u{1F34A}\u{1F34A}\u{1F34A}\u{1F34A}\u{1F34A}\n2  \u{1F34A}\u{1F34A}\u{1F34A}\u{1F34A}\u{1F34A}\u{1F34A}\u{1F34A}\u{1F34A}\n3  \u{1F34A}\u{1F34A}\u{1F34A}\u{1F34A}\u{1F34A}\u{1F34A}\u{1F34A}\u{1F34A}\n4  \u{1F34A}\u{1F34A}\u{1F34A}\u{1F7E0}\u{1F34A}\u{1F34A}\u{1F34A}\u{1F34A}",
            options: [
              "Row 1\n\u7B2C 1 \u884C",
              "Row 2\n\u7B2C 2 \u884C",
              "Row 3\n\u7B2C 3 \u884C",
              "Row 4\n\u7B2C 4 \u884C"
            ],
            answer: 3
          },
          {
            q: "Which row has the odd one?\n\u54EA\u4E00\u884C\u6709\u4E0D\u540C\u7684\uFF1F\n1  \u{1F3EE}\u{1F3EE}\u{1F3EE}\u{1F3EE}\u{1F3EE}\u{1F3EE}\u{1F3EE}\u{1F3EE}\n2  \u{1F3EE}\u{1F3EE}\u{1F3EE}\u{1F3EE}\u{1F3EE}\u{1F3EE}\u{1F3EE}\u{1F3EE}\n3  \u{1F3EE}\u{1F3EE}\u{1F3EE}\u{1F3EE}\u{1F3EE}\u{1F3EE}\u{1F9E7}\u{1F3EE}\n4  \u{1F3EE}\u{1F3EE}\u{1F3EE}\u{1F3EE}\u{1F3EE}\u{1F3EE}\u{1F3EE}\u{1F3EE}",
            options: [
              "Row 1\n\u7B2C 1 \u884C",
              "Row 2\n\u7B2C 2 \u884C",
              "Row 3\n\u7B2C 3 \u884C",
              "Row 4\n\u7B2C 4 \u884C"
            ],
            answer: 2
          },
          {
            q: "Which row has the odd one?\n\u54EA\u4E00\u884C\u6709\u4E0D\u540C\u7684\uFF1F\n1  \u26C4\u26C4\u26C4\u26C4\u26C4\u26C4\u26C4\u26C4\n2  \u26C4\u26C4\u26C4\u26C4\u26C4\u26C4\u26C4\u26C4\n3  \u26C4\u26C4\u26C4\u26C4\u2603\uFE0F\u26C4\u26C4\u26C4\n4  \u26C4\u26C4\u26C4\u26C4\u26C4\u26C4\u26C4\u26C4",
            options: [
              "Row 1\n\u7B2C 1 \u884C",
              "Row 2\n\u7B2C 2 \u884C",
              "Row 3\n\u7B2C 3 \u884C",
              "Row 4\n\u7B2C 4 \u884C"
            ],
            answer: 2
          },
          {
            q: "Which row has the odd one?\n\u54EA\u4E00\u884C\u6709\u4E0D\u540C\u7684\uFF1F\n1  \u{1F98C}\u{1F98C}\u{1F98C}\u{1F98C}\u{1F98C}\u{1F98C}\u{1F98C}\u{1F98C}\n2  \u{1F98C}\u{1F98C}\u{1F98C}\u{1F98C}\u{1F98C}\u{1F98C}\u{1F98C}\u{1F98C}\n3  \u{1F402}\u{1F98C}\u{1F98C}\u{1F98C}\u{1F98C}\u{1F98C}\u{1F98C}\u{1F98C}\n4  \u{1F98C}\u{1F98C}\u{1F98C}\u{1F98C}\u{1F98C}\u{1F98C}\u{1F98C}\u{1F98C}",
            options: [
              "Row 1\n\u7B2C 1 \u884C",
              "Row 2\n\u7B2C 2 \u884C",
              "Row 3\n\u7B2C 3 \u884C",
              "Row 4\n\u7B2C 4 \u884C"
            ],
            answer: 2
          },
          {
            q: "Which row has the odd one?\n\u54EA\u4E00\u884C\u6709\u4E0D\u540C\u7684\uFF1F\n1  \u{1F384}\u{1F384}\u{1F384}\u{1F384}\u{1F384}\u{1F384}\u{1F384}\u{1F384}\n2  \u{1F384}\u{1F384}\u{1F384}\u{1F384}\u{1F384}\u{1F384}\u{1F384}\u{1F384}\n3  \u{1F384}\u{1F384}\u{1F384}\u{1F384}\u{1F384}\u{1F384}\u{1F384}\u{1F384}\n4  \u{1F384}\u{1F384}\u{1F384}\u{1F384}\u{1F384}\u{1F332}\u{1F384}\u{1F384}",
            options: [
              "Row 1\n\u7B2C 1 \u884C",
              "Row 2\n\u7B2C 2 \u884C",
              "Row 3\n\u7B2C 3 \u884C",
              "Row 4\n\u7B2C 4 \u884C"
            ],
            answer: 3
          },
          {
            q: "Which row has the odd one?\n\u54EA\u4E00\u884C\u6709\u4E0D\u540C\u7684\uFF1F\n1  \u2B50\u2B50\u2B50\u2B50\u2B50\u2B50\u{1F31F}\u2B50\n2  \u2B50\u2B50\u2B50\u2B50\u2B50\u2B50\u2B50\u2B50\n3  \u2B50\u2B50\u2B50\u2B50\u2B50\u2B50\u2B50\u2B50\n4  \u2B50\u2B50\u2B50\u2B50\u2B50\u2B50\u2B50\u2B50",
            options: [
              "Row 1\n\u7B2C 1 \u884C",
              "Row 2\n\u7B2C 2 \u884C",
              "Row 3\n\u7B2C 3 \u884C",
              "Row 4\n\u7B2C 4 \u884C"
            ],
            answer: 0
          },
          {
            q: "Which row has the odd one?\n\u54EA\u4E00\u884C\u6709\u4E0D\u540C\u7684\uFF1F\n1  \u{1F432}\u{1F432}\u{1F432}\u{1F432}\u{1F432}\u{1F432}\u{1F432}\u{1F432}\n2  \u{1F409}\u{1F432}\u{1F432}\u{1F432}\u{1F432}\u{1F432}\u{1F432}\u{1F432}\n3  \u{1F432}\u{1F432}\u{1F432}\u{1F432}\u{1F432}\u{1F432}\u{1F432}\u{1F432}\n4  \u{1F432}\u{1F432}\u{1F432}\u{1F432}\u{1F432}\u{1F432}\u{1F432}\u{1F432}",
            options: [
              "Row 1\n\u7B2C 1 \u884C",
              "Row 2\n\u7B2C 2 \u884C",
              "Row 3\n\u7B2C 3 \u884C",
              "Row 4\n\u7B2C 4 \u884C"
            ],
            answer: 1
          },
          {
            q: "Which row has the odd one?\n\u54EA\u4E00\u884C\u6709\u4E0D\u540C\u7684\uFF1F\n1  \u{1F95F}\u{1F95F}\u{1F95F}\u{1F95F}\u{1F95F}\u{1F95F}\u{1F95F}\u{1F95F}\n2  \u{1F95F}\u{1F95F}\u{1F95F}\u{1F95F}\u{1F95F}\u{1F95F}\u{1F95F}\u{1F95F}\n3  \u{1F95F}\u{1F95F}\u{1F95F}\u{1F95F}\u{1F95F}\u{1F95F}\u{1F95F}\u{1F960}\n4  \u{1F95F}\u{1F95F}\u{1F95F}\u{1F95F}\u{1F95F}\u{1F95F}\u{1F95F}\u{1F95F}",
            options: [
              "Row 1\n\u7B2C 1 \u884C",
              "Row 2\n\u7B2C 2 \u884C",
              "Row 3\n\u7B2C 3 \u884C",
              "Row 4\n\u7B2C 4 \u884C"
            ],
            answer: 2
          },
          {
            q: "Which row has the odd one?\n\u54EA\u4E00\u884C\u6709\u4E0D\u540C\u7684\uFF1F\n1  \u{1F514}\u{1F514}\u{1F514}\u{1F514}\u{1F514}\u{1F514}\u{1F514}\u{1F514}\n2  \u{1F514}\u{1F514}\u{1F514}\u{1F514}\u{1F514}\u{1F514}\u{1F514}\u{1F514}\n3  \u{1F514}\u{1F514}\u{1F514}\u{1F514}\u{1F514}\u{1F6CE}\uFE0F\u{1F514}\u{1F514}\n4  \u{1F514}\u{1F514}\u{1F514}\u{1F514}\u{1F514}\u{1F514}\u{1F514}\u{1F514}",
            options: [
              "Row 1\n\u7B2C 1 \u884C",
              "Row 2\n\u7B2C 2 \u884C",
              "Row 3\n\u7B2C 3 \u884C",
              "Row 4\n\u7B2C 4 \u884C"
            ],
            answer: 2
          },
          {
            q: "Which row has the odd one?\n\u54EA\u4E00\u884C\u6709\u4E0D\u540C\u7684\uFF1F\n1  \u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\n2  \u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\n3  \u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F372}\n4  \u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}",
            options: [
              "Row 1\n\u7B2C 1 \u884C",
              "Row 2\n\u7B2C 2 \u884C",
              "Row 3\n\u7B2C 3 \u884C",
              "Row 4\n\u7B2C 4 \u884C"
            ],
            answer: 2
          },
          {
            q: "Which row has the odd one?\n\u54EA\u4E00\u884C\u6709\u4E0D\u540C\u7684\uFF1F\n1  \u{1F42F}\u{1F981}\u{1F981}\u{1F981}\u{1F981}\u{1F981}\u{1F981}\u{1F981}\n2  \u{1F981}\u{1F981}\u{1F981}\u{1F981}\u{1F981}\u{1F981}\u{1F981}\u{1F981}\n3  \u{1F981}\u{1F981}\u{1F981}\u{1F981}\u{1F981}\u{1F981}\u{1F981}\u{1F981}\n4  \u{1F981}\u{1F981}\u{1F981}\u{1F981}\u{1F981}\u{1F981}\u{1F981}\u{1F981}",
            options: [
              "Row 1\n\u7B2C 1 \u884C",
              "Row 2\n\u7B2C 2 \u884C",
              "Row 3\n\u7B2C 3 \u884C",
              "Row 4\n\u7B2C 4 \u884C"
            ],
            answer: 0
          },
          {
            q: "Which row has the odd one?\n\u54EA\u4E00\u884C\u6709\u4E0D\u540C\u7684\uFF1F\n1  \u{1F362}\u{1F362}\u{1F362}\u{1F362}\u{1F362}\u{1F361}\u{1F362}\u{1F362}\n2  \u{1F362}\u{1F362}\u{1F362}\u{1F362}\u{1F362}\u{1F362}\u{1F362}\u{1F362}\n3  \u{1F362}\u{1F362}\u{1F362}\u{1F362}\u{1F362}\u{1F362}\u{1F362}\u{1F362}\n4  \u{1F362}\u{1F362}\u{1F362}\u{1F362}\u{1F362}\u{1F362}\u{1F362}\u{1F362}",
            options: [
              "Row 1\n\u7B2C 1 \u884C",
              "Row 2\n\u7B2C 2 \u884C",
              "Row 3\n\u7B2C 3 \u884C",
              "Row 4\n\u7B2C 4 \u884C"
            ],
            answer: 0
          },
          {
            q: "Which row has the odd one?\n\u54EA\u4E00\u884C\u6709\u4E0D\u540C\u7684\uFF1F\n1  \u{1F381}\u{1F381}\u{1F381}\u{1F381}\u{1F381}\u{1F381}\u{1F381}\u{1F381}\n2  \u{1F381}\u{1F381}\u{1F381}\u{1F381}\u{1F381}\u{1F381}\u{1F381}\u{1F381}\n3  \u{1F381}\u{1F381}\u{1F381}\u{1F381}\u{1F381}\u{1F381}\u{1F381}\u{1F4E6}\n4  \u{1F381}\u{1F381}\u{1F381}\u{1F381}\u{1F381}\u{1F381}\u{1F381}\u{1F381}",
            options: [
              "Row 1\n\u7B2C 1 \u884C",
              "Row 2\n\u7B2C 2 \u884C",
              "Row 3\n\u7B2C 3 \u884C",
              "Row 4\n\u7B2C 4 \u884C"
            ],
            answer: 2
          },
          {
            q: "Which row has the odd one?\n\u54EA\u4E00\u884C\u6709\u4E0D\u540C\u7684\uFF1F\n1  \u{1F414}\u{1F414}\u{1F414}\u{1F414}\u{1F414}\u{1F414}\u{1F414}\u{1F414}\n2  \u{1F414}\u{1F414}\u{1F414}\u{1F414}\u{1F414}\u{1F414}\u{1F414}\u{1F414}\n3  \u{1F414}\u{1F414}\u{1F414}\u{1F414}\u{1F414}\u{1F413}\u{1F414}\u{1F414}\n4  \u{1F414}\u{1F414}\u{1F414}\u{1F414}\u{1F414}\u{1F414}\u{1F414}\u{1F414}",
            options: [
              "Row 1\n\u7B2C 1 \u884C",
              "Row 2\n\u7B2C 2 \u884C",
              "Row 3\n\u7B2C 3 \u884C",
              "Row 4\n\u7B2C 4 \u884C"
            ],
            answer: 2
          },
          {
            q: "Which row has the odd one?\n\u54EA\u4E00\u884C\u6709\u4E0D\u540C\u7684\uFF1F\n1  \u{1F697}\u{1F697}\u{1F697}\u{1F697}\u{1F697}\u{1F697}\u{1F697}\u{1F697}\n2  \u{1F697}\u{1F697}\u{1F697}\u{1F697}\u{1F697}\u{1F699}\u{1F697}\u{1F697}\n3  \u{1F697}\u{1F697}\u{1F697}\u{1F697}\u{1F697}\u{1F697}\u{1F697}\u{1F697}\n4  \u{1F697}\u{1F697}\u{1F697}\u{1F697}\u{1F697}\u{1F697}\u{1F697}\u{1F697}",
            options: [
              "Row 1\n\u7B2C 1 \u884C",
              "Row 2\n\u7B2C 2 \u884C",
              "Row 3\n\u7B2C 3 \u884C",
              "Row 4\n\u7B2C 4 \u884C"
            ],
            answer: 1
          },
          {
            q: "Which row has the odd one?\n\u54EA\u4E00\u884C\u6709\u4E0D\u540C\u7684\uFF1F\n1  \u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\n2  \u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35D}\u{1F35C}\u{1F35C}\n3  \u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\n4  \u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}\u{1F35C}",
            options: [
              "Row 1\n\u7B2C 1 \u884C",
              "Row 2\n\u7B2C 2 \u884C",
              "Row 3\n\u7B2C 3 \u884C",
              "Row 4\n\u7B2C 4 \u884C"
            ],
            answer: 1
          },
          {
            q: "Which row has the odd one?\n\u54EA\u4E00\u884C\u6709\u4E0D\u540C\u7684\uFF1F\n1  \u{1F385}\u{1F385}\u{1F385}\u{1F385}\u{1F385}\u{1F385}\u{1F385}\u{1F385}\n2  \u{1F385}\u{1F385}\u{1F385}\u{1F385}\u{1F385}\u{1F385}\u{1F385}\u{1F385}\n3  \u{1F385}\u{1F385}\u{1F385}\u{1F385}\u{1F474}\u{1F385}\u{1F385}\u{1F385}\n4  \u{1F385}\u{1F385}\u{1F385}\u{1F385}\u{1F385}\u{1F385}\u{1F385}\u{1F385}",
            options: [
              "Row 1\n\u7B2C 1 \u884C",
              "Row 2\n\u7B2C 2 \u884C",
              "Row 3\n\u7B2C 3 \u884C",
              "Row 4\n\u7B2C 4 \u884C"
            ],
            answer: 2
          },
          {
            q: "Which row has the odd one?\n\u54EA\u4E00\u884C\u6709\u4E0D\u540C\u7684\uFF1F\n1  \u{1F42E}\u{1F42E}\u{1F42E}\u{1F42E}\u{1F42E}\u{1F42E}\u{1F42E}\u{1F42E}\n2  \u{1F42E}\u{1F42E}\u{1F42E}\u{1F42E}\u{1F42E}\u{1F42E}\u{1F42E}\u{1F42E}\n3  \u{1F42E}\u{1F42E}\u{1F42E}\u{1F42E}\u{1F42E}\u{1F42E}\u{1F402}\u{1F42E}\n4  \u{1F42E}\u{1F42E}\u{1F42E}\u{1F42E}\u{1F42E}\u{1F42E}\u{1F42E}\u{1F42E}",
            options: [
              "Row 1\n\u7B2C 1 \u884C",
              "Row 2\n\u7B2C 2 \u884C",
              "Row 3\n\u7B2C 3 \u884C",
              "Row 4\n\u7B2C 4 \u884C"
            ],
            answer: 2
          },
          {
            q: "Which row has the odd one?\n\u54EA\u4E00\u884C\u6709\u4E0D\u540C\u7684\uFF1F\n1  \u2615\u{1F375}\u{1F375}\u{1F375}\u{1F375}\u{1F375}\u{1F375}\u{1F375}\n2  \u{1F375}\u{1F375}\u{1F375}\u{1F375}\u{1F375}\u{1F375}\u{1F375}\u{1F375}\n3  \u{1F375}\u{1F375}\u{1F375}\u{1F375}\u{1F375}\u{1F375}\u{1F375}\u{1F375}\n4  \u{1F375}\u{1F375}\u{1F375}\u{1F375}\u{1F375}\u{1F375}\u{1F375}\u{1F375}",
            options: [
              "Row 1\n\u7B2C 1 \u884C",
              "Row 2\n\u7B2C 2 \u884C",
              "Row 3\n\u7B2C 3 \u884C",
              "Row 4\n\u7B2C 4 \u884C"
            ],
            answer: 0
          },
          {
            q: "Which row has the odd one?\n\u54EA\u4E00\u884C\u6709\u4E0D\u540C\u7684\uFF1F\n1  \u{1F600}\u{1F600}\u{1F600}\u{1F600}\u{1F600}\u{1F600}\u{1F600}\u{1F600}\n2  \u{1F600}\u{1F600}\u{1F600}\u{1F600}\u{1F603}\u{1F600}\u{1F600}\u{1F600}\n3  \u{1F600}\u{1F600}\u{1F600}\u{1F600}\u{1F600}\u{1F600}\u{1F600}\u{1F600}\n4  \u{1F600}\u{1F600}\u{1F600}\u{1F600}\u{1F600}\u{1F600}\u{1F600}\u{1F600}",
            options: [
              "Row 1\n\u7B2C 1 \u884C",
              "Row 2\n\u7B2C 2 \u884C",
              "Row 3\n\u7B2C 3 \u884C",
              "Row 4\n\u7B2C 4 \u884C"
            ],
            answer: 1
          },
          {
            q: "Which row has the odd one?\n\u54EA\u4E00\u884C\u6709\u4E0D\u540C\u7684\uFF1F\n1  \u{1F43C}\u{1F43C}\u{1F43C}\u{1F43C}\u{1F43C}\u{1F43C}\u{1F43C}\u{1F43C}\n2  \u{1F43C}\u{1F43C}\u{1F43C}\u{1F43C}\u{1F43B}\u{1F43C}\u{1F43C}\u{1F43C}\n3  \u{1F43C}\u{1F43C}\u{1F43C}\u{1F43C}\u{1F43C}\u{1F43C}\u{1F43C}\u{1F43C}\n4  \u{1F43C}\u{1F43C}\u{1F43C}\u{1F43C}\u{1F43C}\u{1F43C}\u{1F43C}\u{1F43C}",
            options: [
              "Row 1\n\u7B2C 1 \u884C",
              "Row 2\n\u7B2C 2 \u884C",
              "Row 3\n\u7B2C 3 \u884C",
              "Row 4\n\u7B2C 4 \u884C"
            ],
            answer: 1
          },
          {
            q: "Which row has the odd one?\n\u54EA\u4E00\u884C\u6709\u4E0D\u540C\u7684\uFF1F\n1  \u{1F336}\uFE0F\u{1F336}\uFE0F\u{1F336}\uFE0F\u{1F336}\uFE0F\u{1F336}\uFE0F\u{1F336}\uFE0F\u{1F336}\uFE0F\u{1F336}\uFE0F\n2  \u{1F336}\uFE0F\u{1F336}\uFE0F\u{1F336}\uFE0F\u{1F336}\uFE0F\u{1F336}\uFE0F\u{1F955}\u{1F336}\uFE0F\u{1F336}\uFE0F\n3  \u{1F336}\uFE0F\u{1F336}\uFE0F\u{1F336}\uFE0F\u{1F336}\uFE0F\u{1F336}\uFE0F\u{1F336}\uFE0F\u{1F336}\uFE0F\u{1F336}\uFE0F\n4  \u{1F336}\uFE0F\u{1F336}\uFE0F\u{1F336}\uFE0F\u{1F336}\uFE0F\u{1F336}\uFE0F\u{1F336}\uFE0F\u{1F336}\uFE0F\u{1F336}\uFE0F",
            options: [
              "Row 1\n\u7B2C 1 \u884C",
              "Row 2\n\u7B2C 2 \u884C",
              "Row 3\n\u7B2C 3 \u884C",
              "Row 4\n\u7B2C 4 \u884C"
            ],
            answer: 1
          },
          {
            q: "Which row has the odd one?\n\u54EA\u4E00\u884C\u6709\u4E0D\u540C\u7684\uFF1F\n1  \u{1F962}\u{1F962}\u{1F962}\u{1F962}\u{1F962}\u{1F962}\u{1F962}\u{1F962}\n2  \u{1F962}\u{1F962}\u{1F962}\u{1F962}\u{1F962}\u{1F962}\u{1F38B}\u{1F962}\n3  \u{1F962}\u{1F962}\u{1F962}\u{1F962}\u{1F962}\u{1F962}\u{1F962}\u{1F962}\n4  \u{1F962}\u{1F962}\u{1F962}\u{1F962}\u{1F962}\u{1F962}\u{1F962}\u{1F962}",
            options: [
              "Row 1\n\u7B2C 1 \u884C",
              "Row 2\n\u7B2C 2 \u884C",
              "Row 3\n\u7B2C 3 \u884C",
              "Row 4\n\u7B2C 4 \u884C"
            ],
            answer: 1
          },
          {
            q: "Which row has the odd one?\n\u54EA\u4E00\u884C\u6709\u4E0D\u540C\u7684\uFF1F\n1  \u{1F34B}\u{1F348}\u{1F34B}\u{1F34B}\u{1F34B}\u{1F34B}\u{1F34B}\u{1F34B}\n2  \u{1F34B}\u{1F34B}\u{1F34B}\u{1F34B}\u{1F34B}\u{1F34B}\u{1F34B}\u{1F34B}\n3  \u{1F34B}\u{1F34B}\u{1F34B}\u{1F34B}\u{1F34B}\u{1F34B}\u{1F34B}\u{1F34B}\n4  \u{1F34B}\u{1F34B}\u{1F34B}\u{1F34B}\u{1F34B}\u{1F34B}\u{1F34B}\u{1F34B}",
            options: [
              "Row 1\n\u7B2C 1 \u884C",
              "Row 2\n\u7B2C 2 \u884C",
              "Row 3\n\u7B2C 3 \u884C",
              "Row 4\n\u7B2C 4 \u884C"
            ],
            answer: 0
          }
        ],
        minutes: 2,
        ready: true,
        cat: "quiz"
      },
      {
        id: "duel-typing-race",
        name: "Christmas Card Typing Race",
        nameZh: "\u8D3A\u5361\u6253\u5B57\u5FEB\u624B",
        type: "guess",
        icon: "\u2328\uFE0F",
        tagline: "Santa has a thousand cards to send",
        taglineZh: "\u5723\u8BDE\u8001\u4EBA\u6709\u4E00\u5343\u5F20\u8D3A\u5361\u8981\u5BC4",
        rules: [
          "A phrase appears on the TV",
          "Type exactly the same thing",
          "First correct one wins"
        ],
        rulesZh: [
          "\u7535\u89C6\u51FA\u73B0\u4E00\u53E5\u8BDD",
          "\u4E00\u5B57\u4E0D\u5DEE\u6253\u51FA\u6765",
          "\u6700\u5148\u6253\u5BF9\u7684\u8D62"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "competitive",
          "seated"
        ],
        options: {
          rounds: 4,
          seconds: 25
        },
        content: [
          {
            prompt: "\u606D\u559C\u53D1\u8D22",
            hints: [],
            answers: [
              "\u606D\u559C\u53D1\u8D22"
            ]
          },
          {
            prompt: "Merry Christmas",
            hints: [],
            answers: [
              "merry christmas"
            ]
          },
          {
            prompt: "\u5723\u8BDE\u5FEB\u4E50",
            hints: [],
            answers: [
              "\u5723\u8BDE\u5FEB\u4E50"
            ]
          },
          {
            prompt: "Huat ah huat ah",
            hints: [],
            answers: [
              "huat ah huat ah"
            ]
          },
          {
            prompt: "\u8EAB\u4F53\u5065\u5EB7",
            hints: [],
            answers: [
              "\u8EAB\u4F53\u5065\u5EB7"
            ]
          },
          {
            prompt: "Nasi lemak tambah telur",
            hints: [],
            answers: [
              "nasi lemak tambah telur"
            ]
          },
          {
            prompt: "\u4E07\u4E8B\u5982\u610F",
            hints: [],
            answers: [
              "\u4E07\u4E8B\u5982\u610F"
            ]
          },
          {
            prompt: "Kopi peng kurang manis",
            hints: [],
            answers: [
              "kopi peng kurang manis"
            ]
          },
          {
            prompt: "\u5E74\u5E74\u6709\u4F59",
            hints: [],
            answers: [
              "\u5E74\u5E74\u6709\u4F59"
            ]
          },
          {
            prompt: "Santa Claus is coming",
            hints: [],
            answers: [
              "santa claus is coming"
            ]
          },
          {
            prompt: "\u5927\u5409\u5927\u5229",
            hints: [],
            answers: [
              "\u5927\u5409\u5927\u5229"
            ]
          },
          {
            prompt: "Ho ho ho huat",
            hints: [],
            answers: [
              "ho ho ho huat"
            ]
          },
          {
            prompt: "Teh tarik satu",
            hints: [],
            answers: [
              "teh tarik satu"
            ]
          },
          {
            prompt: "\u5E73\u5B89\u591C\u5FEB\u4E50",
            hints: [],
            answers: [
              "\u5E73\u5B89\u591C\u5FEB\u4E50"
            ]
          },
          {
            prompt: "Jingle bells jingle bells",
            hints: [],
            answers: [
              "jingle bells jingle bells"
            ]
          },
          {
            prompt: "Christmas makan time",
            hints: [],
            answers: [
              "christmas makan time"
            ]
          },
          {
            prompt: "\u606D\u795D\u5723\u8BDE",
            hints: [],
            answers: [
              "\u606D\u795D\u5723\u8BDE"
            ]
          },
          {
            prompt: "Santa balik kampung",
            hints: [],
            answers: [
              "santa balik kampung"
            ]
          },
          {
            prompt: "\u65B0\u5E74\u5FEB\u4E50",
            hints: [],
            answers: [
              "\u65B0\u5E74\u5FEB\u4E50"
            ]
          },
          {
            prompt: "Roti canai banjir",
            hints: [],
            answers: [
              "roti canai banjir"
            ]
          }
        ],
        minutes: 2,
        ready: true,
        cat: "race"
      },
      {
        id: "duel-say-it-backwards",
        name: "Upside-Down Christmas Card",
        nameZh: "\u5012\u7740\u5FF5\u7684\u8D3A\u5361",
        type: "guess",
        icon: "\u{1F504}",
        tagline: "Santa read his card upside down",
        taglineZh: "\u5723\u8BDE\u8001\u4EBA\u628A\u8D3A\u5361\u62FF\u53CD\u4E86",
        rules: [
          "A greeting appears backwards",
          "Type it the right way round",
          "First correct one wins"
        ],
        rulesZh: [
          "\u795D\u798F\u8BED\u5012\u7740\u51FA\u73B0",
          "\u628A\u5B83\u6B63\u7740\u6253\u51FA\u6765",
          "\u6700\u5148\u6253\u5BF9\u7684\u8D62"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "easy",
          "calm",
          "seated",
          "chinese"
        ],
        options: {
          rounds: 4,
          seconds: 25
        },
        content: [
          {
            prompt: "\u4E50\u5FEB\u8BDE\u5723",
            hints: [
              "\u5723\u2026\u2026"
            ],
            answers: [
              "\u5723\u8BDE\u5FEB\u4E50"
            ]
          },
          {
            prompt: "\u8D22\u53D1\u559C\u606D",
            hints: [
              "\u606D\u2026\u2026"
            ],
            answers: [
              "\u606D\u559C\u53D1\u8D22"
            ]
          },
          {
            prompt: "\u4E50\u5FEB\u5E74\u65B0",
            hints: [
              "\u65B0\u2026\u2026"
            ],
            answers: [
              "\u65B0\u5E74\u5FEB\u4E50"
            ]
          },
          {
            prompt: "\u5EB7\u5065\u4F53\u8EAB",
            hints: [
              "\u8EAB\u2026\u2026"
            ],
            answers: [
              "\u8EAB\u4F53\u5065\u5EB7"
            ]
          },
          {
            prompt: "\u610F\u5982\u4E8B\u4E07",
            hints: [
              "\u4E07\u2026\u2026"
            ],
            answers: [
              "\u4E07\u4E8B\u5982\u610F"
            ]
          },
          {
            prompt: "\u6210\u4E8B\u60F3\u5FC3",
            hints: [
              "\u5FC3\u2026\u2026"
            ],
            answers: [
              "\u5FC3\u60F3\u4E8B\u6210"
            ]
          },
          {
            prompt: "\u4F59\u6709\u5E74\u5E74",
            hints: [
              "\u5E74\u2026\u2026"
            ],
            answers: [
              "\u5E74\u5E74\u6709\u4F59"
            ]
          },
          {
            prompt: "\u5229\u5927\u5409\u5927",
            hints: [
              "\u5927\u2026\u2026"
            ],
            answers: [
              "\u5927\u5409\u5927\u5229"
            ]
          },
          {
            prompt: "\u5347\u9AD8\u6B65\u6B65",
            hints: [
              "\u6B65\u2026\u2026"
            ],
            answers: [
              "\u6B65\u6B65\u9AD8\u5347"
            ]
          },
          {
            prompt: "\u5B89\u5E73\u5165\u51FA",
            hints: [
              "\u51FA\u2026\u2026"
            ],
            answers: [
              "\u51FA\u5165\u5E73\u5B89"
            ]
          },
          {
            prompt: "\u5B9D\u8FDB\u8D22\u62DB",
            hints: [
              "\u62DB\u2026\u2026"
            ],
            answers: [
              "\u62DB\u8D22\u8FDB\u5B9D"
            ]
          },
          {
            prompt: "\u6EDA\u6EDA\u6E90\u8D22",
            hints: [
              "\u8D22\u2026\u2026"
            ],
            answers: [
              "\u8D22\u6E90\u6EDA\u6EDA"
            ]
          },
          {
            prompt: "\u795E\u7CBE\u9A6C\u9F99",
            hints: [
              "\u9F99\u2026\u2026"
            ],
            answers: [
              "\u9F99\u9A6C\u7CBE\u795E"
            ]
          },
          {
            prompt: "\u8D35\u5BCC\u5F00\u82B1",
            hints: [
              "\u82B1\u2026\u2026"
            ],
            answers: [
              "\u82B1\u5F00\u5BCC\u8D35"
            ]
          },
          {
            prompt: "\u987A\u98CE\u5E06\u4E00",
            hints: [
              "\u4E00\u2026\u2026"
            ],
            answers: [
              "\u4E00\u5E06\u98CE\u987A"
            ]
          },
          {
            prompt: "\u610F\u5982\u7965\u5409",
            hints: [
              "\u5409\u2026\u2026"
            ],
            answers: [
              "\u5409\u7965\u5982\u610F"
            ]
          },
          {
            prompt: "\u6B65\u8FDB\u4E1A\u5B66",
            hints: [
              "\u5B66\u2026\u2026"
            ],
            answers: [
              "\u5B66\u4E1A\u8FDB\u6B65"
            ]
          },
          {
            prompt: "\u9686\u5174\u610F\u751F",
            hints: [
              "\u751F\u2026\u2026"
            ],
            answers: [
              "\u751F\u610F\u5174\u9686"
            ]
          },
          {
            prompt: "\u597D\u591C\u5B89\u5E73",
            hints: [
              "\u5E73\u2026\u2026"
            ],
            answers: [
              "\u5E73\u5B89\u591C\u597D"
            ]
          },
          {
            prompt: "\u4E50\u5FEB\u8BDE\u5723\u5BB6\u5927",
            hints: [
              "\u5927\u2026\u2026"
            ],
            answers: [
              "\u5927\u5BB6\u5723\u8BDE\u5FEB\u4E50"
            ]
          }
        ],
        minutes: 2,
        ready: true,
        cat: "words"
      },
      {
        id: "duel-count-off",
        name: "Santa's Stock Count",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u70B9\u8D27",
        type: "number",
        icon: "\u{1F440}",
        tagline: "The gift warehouse is a mess",
        taglineZh: "\u793C\u7269\u4ED3\u5E93\u4E00\u56E2\u7CDF",
        rules: [
          "A very messy picture appears",
          "Count the thing it asks for",
          "Closest number wins"
        ],
        rulesZh: [
          "\u7535\u89C6\u51FA\u73B0\u5F88\u4E71\u7684\u753B\u9762",
          "\u6570\u9898\u76EE\u8981\u4F60\u627E\u7684\u4E1C\u897F",
          "\u6700\u63A5\u8FD1\u7684\u8D62"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "competitive",
          "seated",
          "gifts"
        ],
        options: {
          rounds: 3,
          seconds: 14
        },
        content: [
          {
            q: "How many satay sticks? \u6709\u51E0\u4E2A\u6C99\u7239\uFF1F\n\u{1F3EE}\u{1F35C}\u{1F362}\u{1F380}\u{1F362}\u{1F3EE}\u{1F362}\u{1F3EE}\u{1F362}\u{1F9E8}\u{1F380}\u{1F380}\n\u{1F380}\u{1F380}\u{1F9E8}\u{1F9E8}\u{1F35A}\u{1F962}\u{1F380}\u{1F380}\u{1F362}\u{1F362}\u{1F362}\u{1F380}\n\u{1F35A}\u{1F362}\u{1F35C}\u{1F362}\u{1F3EE}\u{1F380}\u{1F35C}\u{1F3EE}\u{1F962}\u{1F9E8}\u{1F362}\u{1F362}\n\u{1F9E8}\u{1F380}\u{1F362}\u{1F35C}\u{1F35C}\u{1F962}\u{1F380}\u{1F962}\u{1F35A}\u{1F9E8}\u{1F3EE}\u{1F362}\n\u{1F380}\u{1F9E8}\u{1F35A}\u{1F35C}\u{1F35C}\u{1F3EE}\u{1F362}\u{1F362}\u{1F362}\u{1F35A}\u{1F9E8}\u{1F362}",
            answer: 17
          },
          {
            q: "How many trees? \u6709\u51E0\u4E2A\u5723\u8BDE\u6811\uFF1F\n\u{1F384}\u{1F384}\u{1F9E8}\u{1F962}\u{1F9E8}\u{1F9E8}\u{1F380}\u{1F384}\u{1F384}\u{1F380}\u{1F962}\u{1F35C}\n\u{1F35C}\u{1F962}\u{1F962}\u{1F3EE}\u{1F962}\u{1F962}\u{1F384}\u{1F3EE}\u{1F384}\u{1F384}\u{1F962}\u{1F962}\n\u{1F384}\u{1F35C}\u{1F962}\u{1F384}\u{1F384}\u{1F35C}\u{1F962}\u{1F380}\u{1F3EE}\u{1F384}\u{1F35A}\u{1F380}\n\u{1F962}\u{1F9E8}\u{1F3EE}\u{1F3EE}\u{1F384}\u{1F384}\u{1F9E8}\u{1F384}\u{1F380}\u{1F962}\u{1F384}\u{1F9E8}\n\u{1F384}\u{1F384}\u{1F35A}\u{1F35C}\u{1F384}\u{1F384}\u{1F380}\u{1F9E8}\u{1F3EE}\u{1F380}\u{1F962}\u{1F35C}",
            answer: 19
          },
          {
            q: "How many ang pows? \u6709\u51E0\u4E2A\u7EA2\u5305\uFF1F\n\u{1F380}\u{1F9E7}\u{1F9E7}\u{1F962}\u{1F3EE}\u{1F9E7}\u{1F9E7}\u{1F9E8}\u{1F962}\u{1F9E7}\u{1F9E7}\u{1F9E7}\n\u{1F9E7}\u{1F9E8}\u{1F9E7}\u{1F9E8}\u{1F35A}\u{1F9E7}\u{1F380}\u{1F962}\u{1F9E7}\u{1F9E8}\u{1F35C}\u{1F3EE}\n\u{1F9E8}\u{1F380}\u{1F9E8}\u{1F962}\u{1F35A}\u{1F9E8}\u{1F962}\u{1F35A}\u{1F9E7}\u{1F3EE}\u{1F9E8}\u{1F962}\n\u{1F3EE}\u{1F9E7}\u{1F35C}\u{1F962}\u{1F35A}\u{1F9E8}\u{1F962}\u{1F962}\u{1F35A}\u{1F35C}\u{1F380}\u{1F962}\n\u{1F9E8}\u{1F962}\u{1F35A}\u{1F962}\u{1F9E7}\u{1F9E7}\u{1F35A}\u{1F9E7}\u{1F962}\u{1F9E8}\u{1F962}\u{1F35C}",
            answer: 16
          },
          {
            q: "How many fish? \u6709\u51E0\u4E2A\u9C7C\uFF1F\n\u{1F3EE}\u{1F380}\u{1F35A}\u{1F3EE}\u{1F41F}\u{1F962}\u{1F9E8}\u{1F962}\u{1F41F}\u{1F9E8}\u{1F35C}\u{1F41F}\n\u{1F41F}\u{1F9E8}\u{1F3EE}\u{1F35C}\u{1F35A}\u{1F9E8}\u{1F35A}\u{1F35C}\u{1F41F}\u{1F3EE}\u{1F35A}\u{1F3EE}\n\u{1F41F}\u{1F3EE}\u{1F380}\u{1F41F}\u{1F41F}\u{1F380}\u{1F9E8}\u{1F962}\u{1F35C}\u{1F41F}\u{1F35C}\u{1F41F}\n\u{1F380}\u{1F3EE}\u{1F41F}\u{1F3EE}\u{1F41F}\u{1F9E8}\u{1F41F}\u{1F380}\u{1F41F}\u{1F41F}\u{1F3EE}\u{1F41F}\n\u{1F3EE}\u{1F41F}\u{1F41F}\u{1F41F}\u{1F35A}\u{1F9E8}\u{1F35A}\u{1F35C}\u{1F41F}\u{1F35A}\u{1F41F}\u{1F962}",
            answer: 21
          },
          {
            q: "How many Santas? \u6709\u51E0\u4E2A\u5723\u8BDE\u8001\u4EBA\uFF1F\n\u{1F385}\u{1F35A}\u{1F35A}\u{1F380}\u{1F385}\u{1F385}\u{1F380}\u{1F962}\u{1F962}\u{1F35A}\u{1F35A}\u{1F380}\n\u{1F35C}\u{1F385}\u{1F380}\u{1F35A}\u{1F385}\u{1F962}\u{1F385}\u{1F385}\u{1F9E8}\u{1F962}\u{1F3EE}\u{1F385}\n\u{1F385}\u{1F9E8}\u{1F3EE}\u{1F35A}\u{1F962}\u{1F35A}\u{1F385}\u{1F3EE}\u{1F35A}\u{1F380}\u{1F35A}\u{1F35A}\n\u{1F380}\u{1F9E8}\u{1F9E8}\u{1F35A}\u{1F35A}\u{1F962}\u{1F385}\u{1F9E8}\u{1F35C}\u{1F380}\u{1F35A}\u{1F385}\n\u{1F35A}\u{1F9E8}\u{1F3EE}\u{1F35A}\u{1F35A}\u{1F35C}\u{1F35A}\u{1F380}\u{1F380}\u{1F385}\u{1F9E8}\u{1F385}",
            answer: 14
          },
          {
            q: "How many oranges? \u6709\u51E0\u4E2A\u67D1\uFF1F\n\u{1F9E8}\u{1F34A}\u{1F34A}\u{1F3EE}\u{1F9E8}\u{1F380}\u{1F3EE}\u{1F380}\u{1F3EE}\u{1F35A}\u{1F35C}\u{1F35C}\n\u{1F34A}\u{1F35A}\u{1F34A}\u{1F35A}\u{1F34A}\u{1F9E8}\u{1F34A}\u{1F3EE}\u{1F34A}\u{1F34A}\u{1F35C}\u{1F34A}\n\u{1F9E8}\u{1F9E8}\u{1F3EE}\u{1F9E8}\u{1F3EE}\u{1F35A}\u{1F34A}\u{1F34A}\u{1F962}\u{1F34A}\u{1F34A}\u{1F34A}\n\u{1F34A}\u{1F35A}\u{1F35C}\u{1F34A}\u{1F34A}\u{1F35A}\u{1F380}\u{1F380}\u{1F35C}\u{1F35A}\u{1F3EE}\u{1F34A}\n\u{1F9E8}\u{1F34A}\u{1F380}\u{1F380}\u{1F9E8}\u{1F34A}\u{1F34A}\u{1F35C}\u{1F3EE}\u{1F34A}\u{1F9E8}\u{1F34A}",
            answer: 23
          },
          {
            q: "How many snowmen? \u6709\u51E0\u4E2A\u96EA\u4EBA\uFF1F\n\u{1F3EE}\u26C4\u{1F3EE}\u26C4\u{1F35A}\u{1F3EE}\u26C4\u{1F380}\u{1F3EE}\u26C4\u{1F35C}\u{1F962}\n\u26C4\u26C4\u26C4\u{1F962}\u{1F3EE}\u{1F35A}\u{1F380}\u{1F3EE}\u26C4\u26C4\u{1F35C}\u{1F35C}\n\u{1F380}\u{1F35A}\u{1F3EE}\u{1F962}\u{1F3EE}\u{1F35C}\u{1F3EE}\u{1F962}\u{1F35C}\u{1F35A}\u{1F3EE}\u26C4\n\u26C4\u{1F962}\u{1F3EE}\u{1F3EE}\u{1F962}\u26C4\u26C4\u{1F380}\u{1F3EE}\u{1F380}\u{1F9E8}\u{1F35A}\n\u{1F380}\u{1F9E8}\u26C4\u26C4\u26C4\u26C4\u{1F35C}\u{1F3EE}\u{1F9E8}\u26C4\u{1F962}\u{1F380}",
            answer: 18
          },
          {
            q: "How many bells? \u6709\u51E0\u4E2A\u94C3\u94DB\uFF1F\n\u{1F35C}\u{1F514}\u{1F514}\u{1F514}\u{1F380}\u{1F380}\u{1F380}\u{1F514}\u{1F514}\u{1F514}\u{1F514}\u{1F514}\n\u{1F962}\u{1F9E8}\u{1F962}\u{1F35A}\u{1F514}\u{1F380}\u{1F514}\u{1F514}\u{1F514}\u{1F514}\u{1F3EE}\u{1F35A}\n\u{1F380}\u{1F9E8}\u{1F514}\u{1F35C}\u{1F962}\u{1F514}\u{1F9E8}\u{1F380}\u{1F35C}\u{1F514}\u{1F35A}\u{1F35A}\n\u{1F35C}\u{1F35A}\u{1F3EE}\u{1F962}\u{1F3EE}\u{1F9E8}\u{1F3EE}\u{1F962}\u{1F3EE}\u{1F514}\u{1F962}\u{1F962}\n\u{1F962}\u{1F514}\u{1F962}\u{1F514}\u{1F514}\u{1F514}\u{1F380}\u{1F962}\u{1F962}\u{1F962}\u{1F514}\u{1F9E8}",
            answer: 22
          },
          {
            q: "How many reindeer? \u6709\u51E0\u4E2A\u9A6F\u9E7F\uFF1F\n\u{1F962}\u{1F962}\u{1F98C}\u{1F35C}\u{1F98C}\u{1F98C}\u{1F9E8}\u{1F9E8}\u{1F35A}\u{1F9E8}\u{1F98C}\u{1F380}\n\u{1F35A}\u{1F9E8}\u{1F962}\u{1F962}\u{1F35C}\u{1F9E8}\u{1F35A}\u{1F35C}\u{1F380}\u{1F35C}\u{1F380}\u{1F35C}\n\u{1F35A}\u{1F3EE}\u{1F98C}\u{1F98C}\u{1F98C}\u{1F962}\u{1F962}\u{1F962}\u{1F35C}\u{1F98C}\u{1F9E8}\u{1F98C}\n\u{1F380}\u{1F962}\u{1F380}\u{1F98C}\u{1F3EE}\u{1F9E8}\u{1F9E8}\u{1F3EE}\u{1F380}\u{1F35C}\u{1F35C}\u{1F3EE}\n\u{1F962}\u{1F35C}\u{1F98C}\u{1F9E8}\u{1F962}\u{1F962}\u{1F98C}\u{1F35A}\u{1F98C}\u{1F98C}\u{1F35C}\u{1F98C}",
            answer: 15
          },
          {
            q: "How many dumplings? \u6709\u51E0\u4E2A\u997A\u5B50\uFF1F\n\u{1F35C}\u{1F35C}\u{1F95F}\u{1F3EE}\u{1F95F}\u{1F962}\u{1F9E8}\u{1F95F}\u{1F95F}\u{1F95F}\u{1F380}\u{1F35C}\n\u{1F380}\u{1F962}\u{1F95F}\u{1F95F}\u{1F95F}\u{1F962}\u{1F3EE}\u{1F35A}\u{1F95F}\u{1F95F}\u{1F9E8}\u{1F9E8}\n\u{1F95F}\u{1F380}\u{1F95F}\u{1F962}\u{1F962}\u{1F3EE}\u{1F35C}\u{1F3EE}\u{1F95F}\u{1F9E8}\u{1F35A}\u{1F3EE}\n\u{1F3EE}\u{1F95F}\u{1F95F}\u{1F35A}\u{1F962}\u{1F3EE}\u{1F35A}\u{1F95F}\u{1F95F}\u{1F380}\u{1F35A}\u{1F95F}\n\u{1F3EE}\u{1F95F}\u{1F95F}\u{1F95F}\u{1F9E8}\u{1F35C}\u{1F95F}\u{1F35C}\u{1F35A}\u{1F95F}\u{1F95F}\u{1F9E8}",
            answer: 24
          },
          {
            q: "How many presents? \u6709\u51E0\u4E2A\u793C\u7269\uFF1F\n\u{1F381}\u{1F962}\u{1F962}\u{1F35A}\u{1F3EE}\u{1F35C}\u{1F380}\u{1F381}\u{1F962}\u{1F381}\u{1F35C}\u{1F35C}\n\u{1F9E8}\u{1F381}\u{1F380}\u{1F380}\u{1F381}\u{1F35C}\u{1F9E8}\u{1F381}\u{1F381}\u{1F381}\u{1F381}\u{1F381}\n\u{1F3EE}\u{1F962}\u{1F35A}\u{1F35A}\u{1F962}\u{1F35A}\u{1F381}\u{1F962}\u{1F381}\u{1F381}\u{1F35C}\u{1F962}\n\u{1F380}\u{1F9E8}\u{1F381}\u{1F3EE}\u{1F381}\u{1F381}\u{1F381}\u{1F381}\u{1F381}\u{1F962}\u{1F9E8}\u{1F3EE}\n\u{1F9E8}\u{1F35C}\u{1F380}\u{1F35C}\u{1F962}\u{1F35A}\u{1F380}\u{1F3EE}\u{1F380}\u{1F381}\u{1F3EE}\u{1F380}",
            answer: 20
          },
          {
            q: "How many fish ball sticks? \u6709\u51E0\u4E2A\u9C7C\u4E38\u4E32\uFF1F\n\u{1F962}\u{1F3EE}\u{1F3EE}\u{1F361}\u{1F380}\u{1F3EE}\u{1F380}\u{1F361}\u{1F35C}\u{1F380}\u{1F380}\u{1F361}\n\u{1F380}\u{1F962}\u{1F962}\u{1F3EE}\u{1F35A}\u{1F380}\u{1F3EE}\u{1F361}\u{1F962}\u{1F3EE}\u{1F35A}\u{1F361}\n\u{1F380}\u{1F35A}\u{1F380}\u{1F380}\u{1F3EE}\u{1F361}\u{1F380}\u{1F962}\u{1F3EE}\u{1F962}\u{1F361}\u{1F361}\n\u{1F35A}\u{1F962}\u{1F35A}\u{1F380}\u{1F35A}\u{1F35A}\u{1F361}\u{1F35C}\u{1F35C}\u{1F962}\u{1F9E8}\u{1F35A}\n\u{1F3EE}\u{1F9E8}\u{1F962}\u{1F361}\u{1F361}\u{1F9E8}\u{1F35C}\u{1F361}\u{1F361}\u{1F3EE}\u{1F35C}\u{1F35C}",
            answer: 13
          },
          {
            q: "How many stars? \u6709\u51E0\u4E2A\u661F\u661F\uFF1F\n\u{1F9E8}\u{1F380}\u2B50\u2B50\u{1F9E8}\u2B50\u2B50\u{1F35A}\u2B50\u2B50\u2B50\u2B50\n\u2B50\u{1F9E8}\u{1F962}\u{1F35A}\u{1F9E8}\u{1F35C}\u2B50\u{1F35A}\u{1F380}\u{1F3EE}\u{1F380}\u{1F380}\n\u2B50\u2B50\u2B50\u{1F35C}\u2B50\u{1F35C}\u{1F380}\u{1F35C}\u{1F9E8}\u{1F3EE}\u{1F35C}\u2B50\n\u2B50\u2B50\u{1F3EE}\u{1F3EE}\u{1F3EE}\u{1F962}\u2B50\u2B50\u{1F3EE}\u{1F35A}\u2B50\u{1F9E8}\n\u{1F35C}\u{1F962}\u{1F380}\u2B50\u2B50\u{1F3EE}\u2B50\u2B50\u{1F380}\u{1F9E8}\u{1F35A}\u2B50",
            answer: 25
          },
          {
            q: "How many lions? \u6709\u51E0\u4E2A\u72EE\u5B50\uFF1F\n\u{1F3EE}\u{1F380}\u{1F3EE}\u{1F9E8}\u{1F9E8}\u{1F962}\u{1F981}\u{1F9E8}\u{1F962}\u{1F9E8}\u{1F35C}\u{1F3EE}\n\u{1F3EE}\u{1F9E8}\u{1F962}\u{1F380}\u{1F9E8}\u{1F981}\u{1F3EE}\u{1F962}\u{1F981}\u{1F3EE}\u{1F9E8}\u{1F981}\n\u{1F981}\u{1F9E8}\u{1F962}\u{1F3EE}\u{1F35C}\u{1F380}\u{1F981}\u{1F962}\u{1F3EE}\u{1F35C}\u{1F981}\u{1F962}\n\u{1F3EE}\u{1F380}\u{1F35A}\u{1F962}\u{1F35A}\u{1F380}\u{1F380}\u{1F35A}\u{1F981}\u{1F981}\u{1F9E8}\u{1F380}\n\u{1F9E8}\u{1F981}\u{1F981}\u{1F981}\u{1F35A}\u{1F3EE}\u{1F981}\u{1F3EE}\u{1F981}\u{1F981}\u{1F9E8}\u{1F981}",
            answer: 16
          },
          {
            q: "How many drumsticks? \u6709\u51E0\u4E2A\u9E21\u817F\uFF1F\n\u{1F3EE}\u{1F357}\u{1F962}\u{1F3EE}\u{1F357}\u{1F357}\u{1F357}\u{1F9E8}\u{1F357}\u{1F357}\u{1F35A}\u{1F3EE}\n\u{1F9E8}\u{1F962}\u{1F3EE}\u{1F380}\u{1F962}\u{1F357}\u{1F357}\u{1F35C}\u{1F357}\u{1F380}\u{1F357}\u{1F357}\n\u{1F3EE}\u{1F357}\u{1F35C}\u{1F962}\u{1F35C}\u{1F35A}\u{1F357}\u{1F3EE}\u{1F3EE}\u{1F9E8}\u{1F9E8}\u{1F380}\n\u{1F357}\u{1F962}\u{1F357}\u{1F35A}\u{1F35A}\u{1F35A}\u{1F9E8}\u{1F35C}\u{1F9E8}\u{1F962}\u{1F962}\u{1F962}\n\u{1F357}\u{1F35A}\u{1F35A}\u{1F962}\u{1F380}\u{1F357}\u{1F357}\u{1F35A}\u{1F35C}\u{1F962}\u{1F35A}\u{1F357}",
            answer: 19
          }
        ],
        minutes: 2,
        ready: true,
        cat: "quiz"
      },
      {
        id: "duel-three-doors",
        name: "Christmas Open House: Three Doors",
        nameZh: "\u5723\u8BDE\u5F00\u95E8\uFF1A\u4E09\u6247\u95E8\u4E00\u4E2A\u5B89\u5A23",
        type: "spot",
        icon: "\u{1F6AA}",
        tagline: "She is behind one of them, with questions",
        taglineZh: "\u5979\u5728\u5176\u4E2D\u4E00\u6247\u95E8\u540E\uFF0C\u51C6\u5907\u95EE\u4F60\u95EE\u9898",
        rules: [
          "Pick a door in secret",
          "Auntie is behind one of them",
          "Avoid her more times than your rival"
        ],
        rulesZh: [
          "\u5077\u5077\u9009\u4E00\u6247\u95E8",
          "\u5B89\u5A23\u8EB2\u5728\u5176\u4E2D\u4E00\u6247",
          "\u8EB2\u8FC7\u5979\u6700\u591A\u6B21\u7684\u8D62"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "easy",
          "calm",
          "luck",
          "seated",
          "family"
        ],
        options: {
          rounds: 5,
          seconds: 8,
          bad: 1
        },
        content: [
          {
            q: "You hear slippers.\n\u4F60\u542C\u5230\u62D6\u978B\u58F0\u3002",
            options: [
              "Left door\n\u5DE6\u95E8",
              "Middle door\n\u4E2D\u95E8",
              "Right door\n\u53F3\u95E8"
            ]
          },
          {
            q: "You smell medicated oil.\n\u4F60\u95FB\u5230\u98CE\u6CB9\u7684\u5473\u9053\u3002",
            options: [
              "Left door\n\u5DE6\u95E8",
              "Middle door\n\u4E2D\u95E8",
              "Right door\n\u53F3\u95E8"
            ]
          },
          {
            q: "Someone says: so big already!\n\u6709\u4EBA\u8BF4\uFF1A\u8FD9\u4E48\u5927\u4E86\uFF01",
            options: [
              "Left door\n\u5DE6\u95E8",
              "Middle door\n\u4E2D\u95E8",
              "Right door\n\u53F3\u95E8"
            ]
          },
          {
            q: "She has your baby photo.\n\u5979\u62FF\u7740\u4F60\u5C0F\u65F6\u5019\u7684\u7167\u7247\u3002",
            options: [
              "Left door\n\u5DE6\u95E8",
              "Middle door\n\u4E2D\u95E8",
              "Right door\n\u53F3\u95E8"
            ]
          },
          {
            q: "It has gone very quiet.\n\u7A81\u7136\u5F88\u5B89\u9759\u3002",
            options: [
              "Left door\n\u5DE6\u95E8",
              "Middle door\n\u4E2D\u95E8",
              "Right door\n\u53F3\u95E8"
            ]
          },
          {
            q: "She is calling your full name.\n\u5979\u5728\u53EB\u4F60\u7684\u5168\u540D\u3002",
            options: [
              "Left door\n\u5DE6\u95E8",
              "Middle door\n\u4E2D\u95E8",
              "Right door\n\u53F3\u95E8"
            ]
          },
          {
            q: "She found your Facebook.\n\u5979\u627E\u5230\u4F60\u7684\u8138\u4E66\u4E86\u3002",
            options: [
              "Left door\n\u5DE6\u95E8",
              "Middle door\n\u4E2D\u95E8",
              "Right door\n\u53F3\u95E8"
            ]
          },
          {
            q: "A Tupperware just clicked shut.\n\u4FDD\u9C9C\u76D2\u76D6\u4E0A\u7684\u58F0\u97F3\u3002",
            options: [
              "Left door\n\u5DE6\u95E8",
              "Middle door\n\u4E2D\u95E8",
              "Right door\n\u53F3\u95E8"
            ]
          },
          {
            q: "She says she is leaving. She is not.\n\u5979\u8BF4\u8981\u8D70\u4E86\uFF0C\u5176\u5B9E\u6CA1\u6709\u3002",
            options: [
              "Left door\n\u5DE6\u95E8",
              "Middle door\n\u4E2D\u95E8",
              "Right door\n\u53F3\u95E8"
            ]
          },
          {
            q: "Final door.\n\u6700\u540E\u4E00\u6247\u95E8\u3002",
            options: [
              "Left door\n\u5DE6\u95E8",
              "Middle door\n\u4E2D\u95E8",
              "Right door\n\u53F3\u95E8"
            ]
          }
        ],
        minutes: 2,
        ready: true,
        cat: "luck"
      },
      {
        id: "duel-two-man-bomb",
        name: "Exploding Present Duel",
        nameZh: "\u7206\u70B8\u793C\u7269\u5BF9\u51B3",
        type: "hot",
        icon: "\u{1F4A3}",
        tagline: "The present is ticking",
        taglineZh: "\u793C\u7269\u5728\u6EF4\u7B54\u54CD",
        rules: [
          "The bomb jumps between your phones",
          "Tap to throw it back",
          "Holding it at the bang loses"
        ],
        rulesZh: [
          "\u70B8\u5F39\u5728\u4E24\u53F0\u624B\u673A\u4E4B\u95F4\u8DF3",
          "\u70B9\u4E00\u4E0B\u4E22\u56DE\u53BB",
          "\u7206\u70B8\u65F6\u62FF\u7740\u7684\u4EBA\u8F93"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "competitive",
          "crazy",
          "seated",
          "gifts"
        ],
        options: {
          rounds: 5,
          item: "\u{1F4A3}",
          min: 5,
          max: 14
        },
        content: [],
        minutes: 2,
        ready: true,
        cat: "race"
      },
      {
        id: "duel-roast-battle",
        name: "Christmas Roast Battle",
        nameZh: "\u5723\u8BDE\u6597\u5634\u5927\u8D5B",
        type: "caption",
        icon: "\u{1F336}\uFE0F",
        tagline: "The turkey is not the only thing roasted",
        taglineZh: "\u4ECA\u665A\u88AB\u70E4\u7684\u4E0D\u53EA\u662F\u706B\u9E21",
        rules: [
          "You both answer the same prompt",
          "Your lines face each other on the TV",
          "Everyone watching votes"
        ],
        rulesZh: [
          "\u4E24\u4E2A\u4EBA\u56DE\u7B54\u540C\u4E00\u9898",
          "\u7B54\u6848\u5728\u7535\u89C6\u4E0A\u5BF9\u51B3",
          "\u89C2\u4F17\u6295\u7968\u9009\u8D62\u5BB6"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "crazy",
          "funny",
          "seated",
          "food"
        ],
        options: {
          rounds: 2,
          seconds: 40
        },
        content: [
          {
            prompt: "Describe your rival's singing\n\u5F62\u5BB9\u5BF9\u624B\u5531\u6B4C"
          },
          {
            prompt: "Describe your rival's driving\n\u5F62\u5BB9\u5BF9\u624B\u5F00\u8F66"
          },
          {
            prompt: "What is your rival's cooking like?\n\u5BF9\u624B\u716E\u7684\u83DC\u600E\u6837\uFF1F"
          },
          {
            prompt: "Why is your rival always late?\n\u5BF9\u624B\u4E3A\u4EC0\u4E48\u603B\u662F\u8FDF\u5230\uFF1F"
          },
          {
            prompt: "What animal is your rival, and why?\n\u5BF9\u624B\u50CF\u4EC0\u4E48\u52A8\u7269\uFF1F\u4E3A\u4EC0\u4E48\uFF1F"
          },
          {
            prompt: "What would Santa give your rival?\n\u5723\u8BDE\u8001\u4EBA\u4F1A\u9001\u5BF9\u624B\u4EC0\u4E48\uFF1F"
          },
          {
            prompt: "Write your rival's dating profile\n\u5E2E\u5BF9\u624B\u5199\u5F81\u5A5A\u5E7F\u544A"
          },
          {
            prompt: "Give your rival a hawker stall name\n\u5E2E\u5BF9\u624B\u7684\u5C0F\u8D29\u6863\u53D6\u540D"
          },
          {
            prompt: "What is on your rival's phone right now?\n\u5BF9\u624B\u7684\u624B\u673A\u91CC\u73B0\u5728\u6709\u4EC0\u4E48\uFF1F"
          },
          {
            prompt: "What is your rival's superpower?\n\u5BF9\u624B\u7684\u8D85\u80FD\u529B\u662F\u4EC0\u4E48\uFF1F"
          }
        ],
        minutes: 2,
        ready: true,
        cat: "laugh"
      },
      {
        id: "duel-fifteen-twenty",
        name: "Santa's Fifteen Twenty",
        nameZh: "\u5723\u8BDE\u5341\u4E94\u4E8C\u5341",
        type: "room",
        icon: "\u270A",
        tagline: "The supper classic, Santa hats on",
        taglineZh: "\u5BB5\u591C\u7ECF\u5178\uFF0C\u6234\u5723\u8BDE\u5E3D\u6765\u73A9",
        rules: [
          "Show 0, 5 or 10 with each hand",
          "Call the total of all four hands",
          "Take turns; first right call wins"
        ],
        rulesZh: [
          "\u6BCF\u53EA\u624B\u51FA\u96F6\u3001\u4E94\u6216\u5341",
          "\u558A\u51FA\u56DB\u53EA\u624B\u7684\u603B\u6570",
          "\u8F6E\u6D41\u558A\uFF0C\u5148\u558A\u5BF9\u7684\u8D62"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "competitive",
          "talking",
          "seated",
          "food",
          "local"
        ],
        options: {
          rounds: 1,
          seconds: 60,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        note: "Totals run from 0 to 20: 0, 5, 10, 15, 20. Take turns to call.",
        minutes: 2,
        ready: true,
        cat: "talk"
      },
      {
        id: "duel-thumb-war",
        name: "Santa Thumb War",
        nameZh: "\u5723\u8BDE\u62C7\u6307\u5927\u6218",
        type: "room",
        icon: "\u{1F44D}",
        tagline: "Small finger, big ego",
        taglineZh: "\u5C0F\u5C0F\u62C7\u6307\uFF0C\u5927\u5927\u9762\u5B50",
        rules: [
          "Lock fingers, thumbs up",
          "Pin the other thumb for three seconds",
          "No using your whole arm"
        ],
        rulesZh: [
          "\u56DB\u6307\u6263\u7D27\uFF0C\u62C7\u6307\u7AD6\u8D77",
          "\u538B\u4F4F\u5BF9\u65B9\u62C7\u6307\u4E09\u79D2",
          "\u4E0D\u80FD\u7528\u6574\u53EA\u624B\u81C2"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "easy",
          "active"
        ],
        options: {
          rounds: 1,
          seconds: 45,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        minutes: 2,
        ready: true,
        cat: "move"
      },
      {
        id: "duel-arm-wrestling",
        name: "North Pole Arm Wrestling",
        nameZh: "\u5317\u6781\u63B0\u624B\u8155",
        type: "room",
        icon: "\u{1F4AA}",
        tagline: "Winner carries the presents this year",
        taglineZh: "\u8D62\u7684\u4EBA\u4ECA\u5E74\u8D1F\u8D23\u625B\u793C\u7269",
        rules: [
          "Elbows on the table",
          "Push the other hand down",
          "First hand to touch the table loses"
        ],
        rulesZh: [
          "\u624B\u8098\u653E\u5728\u684C\u4E0A",
          "\u628A\u5BF9\u65B9\u7684\u624B\u538B\u4E0B\u53BB",
          "\u624B\u80CC\u5148\u78B0\u684C\u7684\u8F93"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "competitive",
          "active",
          "gifts"
        ],
        options: {
          rounds: 1,
          seconds: 45,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        note: "Not for anyone with a sore wrist, elbow or shoulder.",
        minutes: 2,
        ready: true,
        cat: "move"
      },
      {
        id: "duel-stare-down",
        name: "Reindeer Stare-Down",
        nameZh: "\u9A6F\u9E7F\u77AA\u773C",
        type: "room",
        icon: "\u{1F440}",
        tagline: "Do not blink. Do not laugh.",
        taglineZh: "\u4E0D\u80FD\u7728\u773C\uFF0C\u4E0D\u80FD\u7B11",
        rules: [
          "Face each other, eyes open",
          "No blinking, no laughing",
          "Last one still staring wins"
        ],
        rulesZh: [
          "\u9762\u5BF9\u9762\uFF0C\u7741\u5927\u773C\u775B",
          "\u4E0D\u80FD\u7728\u773C\uFF0C\u4E0D\u80FD\u7B11",
          "\u6491\u5230\u6700\u540E\u7684\u8D62"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "easy",
          "funny",
          "animals"
        ],
        options: {
          rounds: 1,
          seconds: 90,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        minutes: 2,
        ready: true,
        cat: "act"
      },
      {
        id: "duel-golden-rooster",
        name: "Christmas Tree Balance",
        nameZh: "\u5723\u8BDE\u6811\u91D1\u9E21\u72EC\u7ACB",
        type: "room",
        icon: "\u{1F413}",
        tagline: "Stand like a tree, wobble like jelly",
        taglineZh: "\u7AD9\u5F97\u50CF\u5723\u8BDE\u6811\uFF0C\u6643\u5F97\u50CF\u679C\u51BB",
        rules: [
          "Stand on one leg, arms out",
          "Halfway, close your eyes",
          "Last one standing wins"
        ],
        rulesZh: [
          "\u5355\u811A\u7AD9\uFF0C\u624B\u5F20\u5F00",
          "\u4E00\u534A\u65F6\u95F4\u540E\u95ED\u4E0A\u773C\u775B",
          "\u6700\u540E\u8FD8\u7AD9\u7740\u7684\u8D62"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "easy",
          "active",
          "animals"
        ],
        options: {
          rounds: 1,
          seconds: 60,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        note: "Stand near a wall or sofa. Older players can skip closing their eyes.",
        minutes: 2,
        ready: true,
        cat: "move"
      },
      {
        id: "duel-slipper-toss",
        name: "Santa's Slipper Toss",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u4E22\u62D6\u978B",
        type: "room",
        icon: "\u{1F461}",
        tagline: "Santa came in slippers, it is 33 degrees",
        taglineZh: "\u4E09\u5341\u4E09\u5EA6\uFF0C\u5723\u8BDE\u8001\u4EBA\u7A7F\u62D6\u978B\u6765",
        rules: [
          "Stand behind the line",
          "Kick or toss your slipper at the mat",
          "Closest to the middle wins"
        ],
        rulesZh: [
          "\u7AD9\u5728\u7EBF\u540E\u9762",
          "\u628A\u62D6\u978B\u8E22\u6216\u4E22\u5230\u57AB\u5B50\u4E0A",
          "\u6700\u9760\u8FD1\u4E2D\u95F4\u7684\u8D62"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "crazy",
          "shows",
          "local"
        ],
        options: {
          rounds: 1,
          seconds: 60,
          judge: "host",
          needs: [
            "Slippers\n\u62D6\u978B",
            "A mat or tape on the floor\n\u5730\u57AB\u6216\u5730\u4E0A\u8D34\u80F6\u7EB8"
          ],
          performer: false
        },
        content: [],
        minutes: 2,
        ready: true,
        cat: "skill"
      },
      {
        id: "duel-bean-duel",
        name: "Reindeer Bean Duel",
        nameZh: "\u9A6F\u9E7F\u5939\u8C46\u5927\u8D5B",
        type: "room",
        icon: "\u{1F95C}",
        tagline: "Feed the reindeer, Grandma is judging",
        taglineZh: "\u5582\u9A6F\u9E7F\u5403\u8C46\uFF0C\u963F\u5B37\u5F53\u8BC4\u5BA1",
        rules: [
          "One bowl of beans each",
          "Move them with chopsticks",
          "Most beans in the time wins"
        ],
        rulesZh: [
          "\u6BCF\u4EBA\u4E00\u7897\u8C46",
          "\u7528\u7B77\u5B50\u5939\u5230\u53E6\u4E00\u7897",
          "\u65F6\u95F4\u5185\u5939\u6700\u591A\u7684\u8D62"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "competitive",
          "easy",
          "food",
          "family",
          "animals"
        ],
        options: {
          rounds: 1,
          seconds: 45,
          judge: "host",
          needs: [
            "2 pairs of chopsticks\n2 \u53CC\u7B77\u5B50",
            "4 bowls\n4 \u4E2A\u7897",
            "Peanuts or beans\n\u82B1\u751F\u6216\u8C46\u5B50"
          ],
          performer: false
        },
        content: [],
        minutes: 2,
        ready: true,
        cat: "skill"
      },
      {
        id: "duel-paper-sleigh",
        name: "Paper Sleigh Flight",
        nameZh: "\u7EB8\u96EA\u6A47\u98DE\u884C",
        type: "room",
        icon: "\u2708\uFE0F",
        tagline: "From Penang to Johor, hopefully",
        taglineZh: "\u5E0C\u671B\u80FD\u4ECE\u69DF\u57CE\u98DE\u5230\u67D4\u4F5B",
        rules: [
          "Fold a paper plane in one minute",
          "Throw from the same line",
          "Farthest of three throws wins"
        ],
        rulesZh: [
          "\u4E00\u5206\u949F\u5185\u6298\u7EB8\u98DE\u673A",
          "\u7AD9\u5728\u540C\u4E00\u6761\u7EBF\u4E22",
          "\u4E22\u4E09\u6B21\uFF0C\u6700\u8FDC\u7684\u8D62"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "easy",
          "childhood"
        ],
        options: {
          rounds: 1,
          seconds: 90,
          judge: "host",
          needs: [
            "Paper\n\u7EB8"
          ],
          performer: false
        },
        content: [],
        minutes: 2,
        ready: true,
        cat: "skill"
      },
      {
        id: "duel-balloon-keep-up",
        name: "Snowball Keep-Up",
        nameZh: "\u96EA\u7403\u4E0D\u843D\u5730",
        type: "room",
        icon: "\u{1F388}",
        tagline: "Do not let it touch the floor",
        taglineZh: "\u5343\u4E07\u522B\u8BA9\u5B83\u78B0\u5730",
        rules: [
          "One balloon each",
          "Keep it in the air, one hand only",
          "First balloon on the floor loses"
        ],
        rulesZh: [
          "\u6BCF\u4EBA\u4E00\u4E2A\u6C14\u7403",
          "\u53EA\u80FD\u7528\u4E00\u53EA\u624B\u62CD",
          "\u5148\u843D\u5730\u7684\u8F93"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "easy",
          "active"
        ],
        options: {
          rounds: 1,
          seconds: 60,
          judge: "host",
          needs: [
            "2 balloons\n2 \u4E2A\u6C14\u7403"
          ],
          performer: false
        },
        content: [],
        minutes: 2,
        ready: true,
        cat: "move"
      },
      {
        id: "duel-cup-flip",
        name: "Snowman Cup Flip",
        nameZh: "\u96EA\u4EBA\u7FFB\u676F\u5B50",
        type: "room",
        icon: "\u{1F964}",
        tagline: "Every cup is a snowman's hat",
        taglineZh: "\u6BCF\u4E2A\u676F\u5B50\u90FD\u662F\u96EA\u4EBA\u7684\u5E3D\u5B50",
        rules: [
          "Line up five cups each",
          "Flip each one upside down from the edge",
          "First to land all five wins"
        ],
        rulesZh: [
          "\u6BCF\u4EBA\u6392\u4E94\u4E2A\u676F\u5B50",
          "\u4ECE\u684C\u8FB9\u628A\u676F\u5B50\u7FFB\u8FC7\u6765",
          "\u5148\u7FFB\u597D\u4E94\u4E2A\u7684\u8D62"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "competitive",
          "shows"
        ],
        options: {
          rounds: 1,
          seconds: 60,
          judge: "host",
          needs: [
            "10 paper or plastic cups\n10 \u4E2A\u7EB8\u676F\u6216\u5851\u6599\u676F"
          ],
          performer: false
        },
        content: [],
        minutes: 2,
        ready: true,
        cat: "skill"
      },
      {
        id: "duel-hot-hands",
        name: "Mitten Hot Hands",
        nameZh: "\u5723\u8BDE\u6253\u624B\u80CC",
        type: "room",
        icon: "\u{1F590}\uFE0F",
        tagline: "The school recess reflex test",
        taglineZh: "\u4E0B\u8BFE\u65F6\u95F4\u7684\u53CD\u5E94\u6D4B\u8BD5",
        rules: [
          "Hands on hands, palms together",
          "Bottom player taps, top player dodges",
          "Three gentle taps wins"
        ],
        rulesZh: [
          "\u624B\u653E\u5728\u5BF9\u65B9\u624B\u4E0A",
          "\u4E0B\u9762\u7684\u62CD\uFF0C\u4E0A\u9762\u7684\u8EB2",
          "\u8F7B\u8F7B\u62CD\u4E2D\u4E09\u6B21\u5C31\u8D62"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "competitive",
          "active",
          "childhood"
        ],
        options: {
          rounds: 1,
          seconds: 60,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        note: "Gentle taps only. Swap after each miss.",
        minutes: 2,
        ready: true,
        cat: "move"
      },
      {
        id: "duel-mic-battle",
        name: "Christmas Mic Battle",
        nameZh: "\u5723\u8BDE\u62A2\u9EA6\u5927\u6218",
        type: "room",
        icon: "\u{1F3A4}",
        tagline: "Two singers, one crowd",
        taglineZh: "\u4E24\u4E2A\u6B4C\u624B\uFF0C\u4E00\u7FA4\u89C2\u4F17",
        rules: [
          "Each picks a song, Christmas or not",
          "Sing for thirty seconds each",
          "Everyone watching votes"
        ],
        rulesZh: [
          "\u5404\u9009\u4E00\u9996\u6B4C\uFF0C\u5723\u8BDE\u6B4C\u6216\u5176\u4ED6",
          "\u6BCF\u4EBA\u5531\u4E09\u5341\u79D2",
          "\u89C2\u4F17\u6295\u7968\u9009\u8D62\u5BB6"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "crazy",
          "music",
          "shows"
        ],
        options: {
          rounds: 1,
          seconds: 75,
          judge: "vote",
          needs: [],
          performer: false
        },
        content: [],
        minutes: 2,
        ready: true,
        cat: "music"
      },
      {
        id: "duel-lime-face",
        name: "Rudolph's Lime Face",
        nameZh: "\u9C81\u9053\u592B\u5403\u9178\u67D1",
        type: "room",
        icon: "\u{1F34B}",
        tagline: "Smile like it is Christmas pudding",
        taglineZh: "\u7B11\u5F97\u50CF\u5728\u5403\u5723\u8BDE\u5E03\u4E01",
        rules: [
          "Each takes a slice of lime",
          "Eat it with no change of face",
          "Everyone votes for the best poker face"
        ],
        rulesZh: [
          "\u6BCF\u4EBA\u4E00\u7247\u9178\u67D1",
          "\u5403\u4E0B\u53BB\uFF0C\u4E0D\u80FD\u53D8\u8138",
          "\u5927\u5BB6\u6295\u7968\u9009\u6700\u6DE1\u5B9A\u7684"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "crazy",
          "funny",
          "food",
          "animals"
        ],
        options: {
          rounds: 1,
          seconds: 45,
          judge: "vote",
          needs: [
            "Lime or calamansi slices\n\u9752\u67E0\u6216\u9178\u67D1\u7247"
          ],
          performer: false
        },
        content: [],
        note: "Skip it for anyone with a sore stomach or an allergy.",
        minutes: 2,
        ready: true,
        cat: "act"
      },
      {
        id: "duel-sock-grab",
        name: "Christmas Sock Grab",
        nameZh: "\u62A2\u5723\u8BDE\u889C",
        type: "room",
        icon: "\u{1F9E6}",
        tagline: "Protect your sock with your life",
        taglineZh: "\u7528\u751F\u547D\u4FDD\u62A4\u4F60\u7684\u889C\u5B50",
        rules: [
          "Sit on the floor, facing each other",
          "Pull off the other person's sock",
          "No kicking; first sock off wins"
        ],
        rulesZh: [
          "\u9762\u5BF9\u9762\u5750\u5728\u5730\u4E0A",
          "\u62C9\u6389\u5BF9\u65B9\u7684\u889C\u5B50",
          "\u4E0D\u80FD\u8E22\u4EBA\uFF0C\u5148\u62C9\u6389\u7684\u8D62"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "crazy",
          "active",
          "local"
        ],
        options: {
          rounds: 1,
          seconds: 45,
          judge: "host",
          needs: [
            "Socks on both players\n\u4E24\u4EBA\u90FD\u7A7F\u889C\u5B50"
          ],
          performer: false
        },
        content: [],
        note: "Clear the floor first.",
        minutes: 2,
        ready: true,
        cat: "move"
      },
      {
        id: "duel-never-say-yes",
        name: "Never Say Yes to Santa",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u5957\u4F60\u8BDD",
        type: "room",
        icon: "\u{1F910}",
        tagline: "Santa's questions are a trap",
        taglineZh: "\u5723\u8BDE\u8001\u4EBA\u7684\u95EE\u9898\u90FD\u662F\u9677\u9631",
        rules: [
          "Ask each other questions, non-stop",
          "Never say yes, no, or \u662F / \u4E0D\u662F",
          "First slip loses"
        ],
        rulesZh: [
          "\u4E0D\u505C\u4E92\u76F8\u95EE\u95EE\u9898",
          "\u4E0D\u80FD\u8BF4 yes\u3001no\u3001\u662F\u3001\u4E0D\u662F",
          "\u5148\u8BF4\u6F0F\u5634\u7684\u8F93"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "easy",
          "funny",
          "talking",
          "seated"
        ],
        options: {
          rounds: 1,
          seconds: 60,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        minutes: 2,
        ready: true,
        cat: "talk"
      },
      {
        id: "duel-flattery-battle",
        name: "Get on the Nice List",
        nameZh: "\u62CD\u9A6C\u5C41\u4E0A\u4E56\u5B69\u5B50\u540D\u5355",
        type: "room",
        icon: "\u{1F490}",
        tagline: "Praise until it hurts",
        taglineZh: "\u5938\u5230\u53D7\u4E0D\u4E86",
        rules: [
          "Take turns praising the host",
          "Go bigger every time",
          "Everyone votes for the best flatterer"
        ],
        rulesZh: [
          "\u8F6E\u6D41\u5938\u4E3B\u4EBA",
          "\u4E00\u6B21\u6BD4\u4E00\u6B21\u5938\u5F20",
          "\u5927\u5BB6\u6295\u7968\u9009\u6700\u4F1A\u5938\u7684"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "easy",
          "funny",
          "talking",
          "seated"
        ],
        options: {
          rounds: 1,
          seconds: 60,
          judge: "vote",
          needs: [],
          performer: false
        },
        content: [],
        minutes: 2,
        ready: true,
        cat: "talk"
      },
      {
        id: "duel-straw-snow",
        name: "Straw Snow Race",
        nameZh: "\u5438\u7BA1\u8FD0\u96EA",
        type: "room",
        icon: "\u{1F964}",
        tagline: "No hands, only bubble tea skills",
        taglineZh: "\u4E0D\u80FD\u7528\u624B\uFF0C\u53EA\u9760\u559D\u73CD\u5976\u7684\u529F\u529B",
        rules: [
          "Pick up paper snow with a straw",
          "Carry it to your bowl, no hands",
          "Most snow in the time wins"
        ],
        rulesZh: [
          "\u7528\u5438\u7BA1\u5438\u8D77\u7EB8\u96EA\u82B1",
          "\u8FD0\u5230\u7897\u91CC\uFF0C\u4E0D\u80FD\u7528\u624B",
          "\u65F6\u95F4\u5185\u8FD0\u6700\u591A\u7684\u8D62"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "competitive",
          "food"
        ],
        options: {
          rounds: 1,
          seconds: 45,
          judge: "host",
          needs: [
            "2 bubble tea straws\n2 \u652F\u73CD\u5976\u5438\u7BA1",
            "Small paper pieces\n\u5C0F\u7EB8\u7247",
            "2 bowls\n2 \u4E2A\u7897"
          ],
          performer: false
        },
        content: [],
        note: "Pieces should be wider than the straw, about 3 cm.",
        minutes: 2,
        ready: true,
        cat: "skill"
      },
      {
        id: "duel-blind-santa",
        name: "Blindfold Santa",
        nameZh: "\u95ED\u773C\u753B\u5723\u8BDE\u8001\u4EBA",
        type: "room",
        icon: "\u{1F648}",
        tagline: "Is that a beard or a bowl of mee?",
        taglineZh: "\u90A3\u662F\u80E1\u5B50\u8FD8\u662F\u4E00\u7897\u9762\uFF1F",
        rules: [
          "Close your eyes, pen on paper",
          "Draw Santa in thirty seconds",
          "Everyone votes for the best one"
        ],
        rulesZh: [
          "\u95ED\u4E0A\u773C\u775B\uFF0C\u62FF\u597D\u7B14",
          "\u4E09\u5341\u79D2\u5185\u753B\u51FA\u5723\u8BDE\u8001\u4EBA",
          "\u5927\u5BB6\u6295\u7968\u9009\u6700\u50CF\u7684"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "easy",
          "crazy",
          "funny",
          "seated"
        ],
        options: {
          rounds: 1,
          seconds: 30,
          judge: "vote",
          needs: [
            "Paper\n\u7EB8",
            "2 pens\n2 \u652F\u7B14"
          ],
          performer: false
        },
        content: [],
        minutes: 1,
        ready: true,
        cat: "draw"
      },
      {
        id: "duel-one-two-jus",
        name: "Mitten One Two Jus",
        nameZh: "\u624B\u5957\u526A\u5200\u77F3\u5934\u5E03",
        type: "duelpick",
        icon: "\u270C\uFE0F",
        tagline: "No slow hands, the TV is watching",
        taglineZh: "\u7535\u89C6\u5728\u770B\uFF0C\u4E0D\u80FD\u6162\u51FA",
        rules: [
          "Pick rock, paper or scissors",
          "Both reveal together on the TV",
          "First to three wins"
        ],
        rulesZh: [
          "\u9009\u77F3\u5934\u3001\u526A\u5200\u6216\u5E03",
          "\u7535\u89C6\u540C\u65F6\u63ED\u6653",
          "\u5148\u8D62\u4E09\u5C40"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "easy",
          "calm",
          "luck",
          "seated",
          "local",
          "childhood"
        ],
        options: {
          target: 3,
          seconds: 6,
          mode: "jus"
        },
        content: [],
        note: "Engine A, secret pick: both players pick in secret, then the TV reveals both at once. Standard rules, first to 3.",
        minutes: 3,
        ready: false,
        cat: "luck"
      },
      {
        id: "duel-snowball-penalty",
        name: "Snowball Penalty",
        nameZh: "\u96EA\u7403\u70B9\u7403\u5927\u6218",
        type: "duelpick",
        icon: "\u26BD",
        tagline: "Harimau Malaya, but with snow",
        taglineZh: "\u50CF\u770B\u9A6C\u6765\u4E9A\u4E4B\u864E\uFF0C\u4E0D\u8FC7\u662F\u96EA\u7403",
        rules: [
          "Shooter picks left, middle or right",
          "Keeper picks where to jump",
          "Five shots each, most goals win"
        ],
        rulesZh: [
          "\u5C04\u624B\u9009\u5DE6\u3001\u4E2D\u3001\u53F3",
          "\u5B88\u95E8\u5458\u9009\u6251\u54EA\u8FB9",
          "\u6BCF\u4EBA\u4E94\u7403\uFF0C\u8FDB\u591A\u7684\u8D62"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "competitive",
          "seated"
        ],
        options: {
          shots: 5,
          seconds: 6,
          mode: "penalty"
        },
        content: [],
        note: "Engine A, secret pick: both players pick in secret, then the TV reveals both at once. Goal if the picks differ. Swap roles after every shot; sudden death at a draw.",
        minutes: 3,
        ready: false,
        cat: "race"
      },
      {
        id: "duel-greedy-ang-pow",
        name: "Greedy Christmas Stocking",
        nameZh: "\u8D2A\u5FC3\u5723\u8BDE\u889C\u7EA2\u5305",
        type: "duelpick",
        icon: "\u{1F9E7}",
        tagline: "One more. Just one more.",
        taglineZh: "\u518D\u4E00\u4E2A\uFF0C\u518D\u4E00\u4E2A\u5C31\u597D",
        rules: [
          "Open ang pows and add up the money",
          "Stop any time and keep it",
          "Open the empty one and lose it all"
        ],
        rulesZh: [
          "\u62C6\u7EA2\u5305\uFF0C\u94B1\u4F1A\u7D2F\u79EF",
          "\u968F\u65F6\u53EF\u4EE5\u505C\uFF0C\u628A\u94B1\u7559\u4E0B",
          "\u62C6\u5230\u7A7A\u7684\uFF0C\u5168\u90E8\u6CA1\u6709"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "easy",
          "crazy",
          "luck",
          "seated",
          "gifts",
          "money"
        ],
        options: {
          rounds: 3,
          seconds: 8,
          mode: "greedy"
        },
        content: [],
        note: "Engine A, secret pick: both players pick in secret, then the TV reveals both at once. Each round both choose Open or Stop. Every opened ang pow adds RM2 to RM20, with a 1 in 6 chance of an empty one that wipes that round. Highest total after three rounds.",
        minutes: 3,
        ready: false,
        cat: "luck"
      },
      {
        id: "duel-snowman-sumo",
        name: "Snowman Sumo",
        nameZh: "\u96EA\u4EBA\u76F8\u6251",
        type: "duelpick",
        icon: "\u26C4",
        tagline: "Two fat snowmen, one small pond",
        taglineZh: "\u4E24\u4E2A\u80D6\u96EA\u4EBA\uFF0C\u4E00\u4E2A\u5C0F\u51B0\u6C60",
        rules: [
          "Pick push, dodge or grab, in secret",
          "Dodge beats push, grab beats dodge",
          "Push beats grab; three steps to win"
        ],
        rulesZh: [
          "\u5077\u5077\u9009\u63A8\u3001\u95EA\u6216\u62B1",
          "\u95EA\u8D62\u63A8\uFF0C\u62B1\u8D62\u95EA",
          "\u63A8\u8D62\u62B1\uFF0C\u63A8\u4E09\u6B65\u5C31\u8D62"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "competitive",
          "crazy",
          "seated"
        ],
        options: {
          steps: 3,
          seconds: 6,
          mode: "sumo"
        },
        content: [],
        note: "Engine A, secret pick: both players pick in secret, then the TV reveals both at once. The winner of each pick pushes the loser one step towards the edge. Three steps from the middle and you fall in.",
        minutes: 3,
        ready: false,
        cat: "race"
      },
      {
        id: "duel-santa-noughts",
        name: "Santa vs Rudolph XOX",
        nameZh: "\u5723\u8BDE\u4E95\u5B57\u68CB",
        type: "board",
        icon: "\u2B55",
        tagline: "Three in a row before dessert",
        taglineZh: "\u751C\u54C1\u4E0A\u684C\u524D\u8FDE\u6210\u4E09\u4E2A",
        rules: [
          "Take turns to place your character",
          "Three in a row wins",
          "Only your last three stay on the board"
        ],
        rulesZh: [
          "\u8F6E\u6D41\u653E\u4F60\u7684\u89D2\u8272",
          "\u4E09\u4E2A\u8FDE\u6210\u4E00\u7EBF\u5C31\u8D62",
          "\u68CB\u76D8\u53EA\u7559\u4F60\u6700\u540E\u4E09\u4E2A"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "easy",
          "calm",
          "seated",
          "childhood",
          "animals"
        ],
        options: {
          size: 3,
          line: 3,
          keep: 3,
          cols: 3,
          rows: 3,
          marks: [
            "\u{1F385}",
            "\u{1F98C}"
          ]
        },
        content: [],
        note: "Engine B, shared board: the board is on the TV, players take turns by tapping a square on the phone, 10 seconds a turn. 3 by 3. When a player places a fourth piece, their oldest one disappears, so there is never a draw.",
        minutes: 3,
        ready: false,
        cat: "luck"
      },
      {
        id: "duel-four-lights",
        name: "Four Lights in a Row",
        nameZh: "\u5723\u8BDE\u706F\u56DB\u8FDE\u7EBF",
        type: "board",
        icon: "\u{1F534}",
        tagline: "Drop the lights, do not trip the fuse",
        taglineZh: "\u653E\u706F\u6CE1\uFF0C\u522B\u8DF3\u7535",
        rules: [
          "Drop a light into a column",
          "Lights stack from the bottom",
          "Four in a row, any direction, wins"
        ],
        rulesZh: [
          "\u628A\u706F\u6CE1\u653E\u8FDB\u4E00\u5217",
          "\u706F\u6CE1\u4ECE\u4E0B\u5F80\u4E0A\u53E0",
          "\u4EFB\u4F55\u65B9\u5411\u8FDE\u56DB\u4E2A\u5C31\u8D62"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "competitive",
          "seated"
        ],
        options: {
          cols: 7,
          rows: 6,
          line: 4,
          drop: true,
          marks: [
            "\u{1F534}",
            "\u{1F7E1}"
          ]
        },
        content: [],
        note: "Engine B, shared board: the board is on the TV, players take turns by tapping a square on the phone, 10 seconds a turn. 7 wide, 6 high, pieces fall down.",
        minutes: 3,
        ready: false,
        cat: "luck"
      },
      {
        id: "duel-five-snowflakes",
        name: "Five Snowflakes",
        nameZh: "\u5723\u8BDE\u4E94\u5B50\u68CB",
        type: "board",
        icon: "\u2744\uFE0F",
        tagline: "The game you played in your maths book",
        taglineZh: "\u4F60\u5728\u6570\u5B66\u7C3F\u4E0A\u73A9\u8FC7\u7684",
        rules: [
          "Take turns to place a snowflake",
          "Block your rival",
          "Five in a row wins"
        ],
        rulesZh: [
          "\u8F6E\u6D41\u653E\u96EA\u82B1",
          "\u6321\u4F4F\u5BF9\u624B",
          "\u4E94\u4E2A\u8FDE\u6210\u4E00\u7EBF\u5C31\u8D62"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "competitive",
          "seated",
          "childhood"
        ],
        options: {
          size: 11,
          line: 5,
          cols: 11,
          rows: 11,
          marks: [
            "\u2744\uFE0F",
            "\u{1F384}"
          ]
        },
        content: [],
        note: "Engine B, shared board: the board is on the TV, players take turns by tapping a square on the phone, 10 seconds a turn. Gomoku on 11 by 11. On a phone, tap once to aim and again to confirm.",
        minutes: 3,
        ready: false,
        cat: "luck"
      },
      {
        id: "duel-matching-presents",
        name: "Matching Presents",
        nameZh: "\u793C\u7269\u7FFB\u7FFB\u4E50",
        type: "pairs",
        icon: "\u{1F3B4}",
        tagline: "Where was that durian again?",
        taglineZh: "\u521A\u624D\u90A3\u4E2A\u69B4\u83B2\u5728\u54EA\u91CC\uFF1F",
        rules: [
          "Turn over two cards on the TV",
          "A pair is yours, and go again",
          "Most pairs wins"
        ],
        rulesZh: [
          "\u7FFB\u5F00\u7535\u89C6\u4E0A\u7684\u4E24\u5F20\u724C",
          "\u6210\u5BF9\u5C31\u5F52\u4F60\uFF0C\u518D\u7FFB\u4E00\u6B21",
          "\u6700\u591A\u5BF9\u7684\u8D62"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "easy",
          "calm",
          "seated",
          "food",
          "local",
          "gifts"
        ],
        options: {
          pairs: 8,
          cols: 4
        },
        content: [],
        note: "Engine B, shared board: the board is on the TV, players take turns by tapping a square on the phone, 10 seconds a turn. 4 by 5 cards, ten pairs. Suggested faces: \u{1F385} \u{1F98C} \u26C4 \u{1F9E7} \u{1F3EE} \u{1F981} \u{1F35C} \u{1F362} \u{1F95F} \u{1F004}.",
        minutes: 3,
        ready: false,
        cat: "luck"
      },
      {
        id: "duel-liars-dice",
        name: "Santa's Liar's Dice",
        nameZh: "\u5723\u8BDE\u5439\u725B\u9AB0\u5B50",
        type: "dice",
        icon: "\u{1F3B2}",
        tagline: "Bluff badly and join the naughty list",
        taglineZh: "\u5439\u725B\u88AB\u6293\u5C31\u4E0A\u987D\u76AE\u540D\u5355",
        rules: [
          "Five hidden dice each, on your phone",
          "Bid higher, or call the bluff",
          "Caught bluffing? You lose"
        ],
        rulesZh: [
          "\u6BCF\u4EBA\u4E94\u7C92\u9AB0\u5B50\uFF0C\u53EA\u6709\u81EA\u5DF1\u770B\u5230",
          "\u5F80\u4E0A\u558A\uFF0C\u6216\u5F00\u5BF9\u65B9",
          "\u5439\u725B\u88AB\u6293\u5C31\u8F93"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "competitive",
          "seated",
          "local"
        ],
        options: {
          dice: 5,
          target: 1
        },
        content: [],
        note: "Engine C, hidden hand: each phone shows its own dice, the TV shows only the bids. A bid is a count and a face, such as four 5s; each bid must be higher. Ones are wild until someone bids ones. One hand decides it. No drinking needed.",
        minutes: 3,
        ready: false,
        cat: "bluff"
      },
      {
        id: "duel-number-bomb",
        name: "Christmas Cracker Bomb",
        nameZh: "\u5723\u8BDE\u62C9\u70AE\u6570\u5B57\u70B8\u5F39",
        type: "bomb",
        icon: "\u{1F9E8}",
        tagline: "Somewhere from 1 to 100, it is waiting",
        taglineZh: "\u5B83\u5C31\u85CF\u5728 1 \u5230 100 \u4E4B\u95F4",
        rules: [
          "A secret bomb number is hidden",
          "Take turns; the range gets smaller",
          "Say the bomb number and you lose"
        ],
        rulesZh: [
          "\u6709\u4E00\u4E2A\u79D8\u5BC6\u70B8\u5F39\u6570\u5B57",
          "\u8F6E\u6D41\u731C\uFF0C\u8303\u56F4\u8D8A\u6765\u8D8A\u5C0F",
          "\u731C\u4E2D\u70B8\u5F39\u7684\u4EBA\u8F93"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "easy",
          "calm",
          "luck",
          "seated",
          "local"
        ],
        options: {
          min: 1,
          max: 100,
          rounds: 1
        },
        content: [],
        note: "Engine B without a board: the TV shows the range left, such as 34 to 61. The player types a number inside it. The range must shrink every turn.",
        minutes: 3,
        ready: false,
        cat: "luck"
      },
      {
        id: "duel-snowball-pingpong",
        name: "Snowball Ping-Pong",
        nameZh: "\u96EA\u7403\u4E52\u4E53",
        type: "pong",
        icon: "\u{1F3D3}",
        tagline: "Two phones, one TV, no mercy",
        taglineZh: "\u4E24\u53F0\u624B\u673A\uFF0C\u4E00\u53F0\u7535\u89C6\uFF0C\u4E0D\u7559\u60C5\u9762",
        rules: [
          "Slide to move your bat on the TV",
          "The snowball gets faster and faster",
          "First to five points wins"
        ],
        rulesZh: [
          "\u6ED1\u52A8\u624B\u673A\u63A7\u5236\u7403\u62CD",
          "\u96EA\u7403\u8D8A\u6765\u8D8A\u5FEB",
          "\u5148\u62FF\u4E94\u5206\u7684\u8D62"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "competitive",
          "seated"
        ],
        options: {
          target: 5
        },
        content: [],
        note: "Engine D, live control: classic pong. Phones send a bat position about 15 times a second. Make the bat large and the start slow, because phones and TV have some delay.",
        minutes: 3,
        ready: false,
        cat: "race"
      },
      {
        id: "duel-high-low-cards",
        name: "Santa's Big or Small",
        nameZh: "\u5723\u8BDE\u6BD4\u5927\u5C0F",
        type: "duelpick",
        icon: "\u{1F0CF}",
        tagline: "One card each, and a lot of shouting",
        taglineZh: "\u4E00\u4EBA\u4E00\u5F20\u724C\uFF0C\u558A\u5F97\u5F88\u5927\u58F0",
        rules: [
          "Each gets three secret cards",
          "Play one card a round, both together",
          "Highest card wins; best of three"
        ],
        rulesZh: [
          "\u6BCF\u4EBA\u4E09\u5F20\u79D8\u5BC6\u724C",
          "\u6BCF\u5C40\u540C\u65F6\u51FA\u4E00\u5F20",
          "\u5927\u7684\u8D62\uFF0C\u4E09\u5C40\u4E24\u80DC"
        ],
        duel: true,
        minPlayers: 2,
        maxPlayers: 2,
        tags: [
          "easy",
          "calm",
          "luck",
          "seated"
        ],
        options: {
          cards: 3,
          mode: "cards"
        },
        content: [],
        note: "Engine A with a hidden hand: deal three different cards from 1 to 13 to each player. The order you play them in is the whole game. A tied card replays with a new pair.",
        minutes: 3,
        ready: false,
        cat: "luck"
      },
      {
        id: "pump-santa",
        cat: "race",
        name: "Pump Up the Santa",
        nameZh: "\u7ED9\u5723\u8BDE\u8001\u4EBA\u6253\u6C14",
        type: "mash",
        icon: "\u{1F388}",
        tagline: "The lawn Santa went flat again",
        taglineZh: "\u95E8\u53E3\u7684\u5145\u6C14\u5723\u8BDE\u8001\u4EBA\u53C8\u6241\u4E86",
        rules: [
          "Tap to pump air into your Santa",
          "Keep going until he stands up",
          "First Santa standing wins"
        ],
        rulesZh: [
          "\u70B9\u624B\u673A\u7ED9\u5723\u8BDE\u8001\u4EBA\u6253\u6C14",
          "\u6253\u5230\u4ED6\u7AD9\u8D77\u6765",
          "\u5148\u7AD9\u8D77\u6765\u7684\u8D62"
        ],
        minPlayers: 2,
        tags: [
          "competitive",
          "easy",
          "seated"
        ],
        options: {
          seconds: 18,
          gesture: "tap",
          runner: "\u{1F385}"
        },
        content: [],
        minutes: 1,
        ready: true
      },
      {
        id: "wash-the-dishes",
        cat: "race",
        name: "Christmas Dinner Dishes",
        nameZh: "\u5723\u8BDE\u5927\u9910\u6D17\u7897\u738B",
        type: "mash",
        icon: "\u{1F37D}\uFE0F",
        tagline: "Thirty people ate, one person washes",
        taglineZh: "\u4E09\u5341\u4E2A\u4EBA\u5403\uFF0C\u4E00\u4E2A\u4EBA\u6D17",
        rules: [
          "Tap left and right to scrub",
          "Keep a steady rhythm",
          "Cleanest pile of plates wins"
        ],
        rulesZh: [
          "\u5DE6\u53F3\u8F6E\u6D41\u70B9\u6765\u5237\u7897",
          "\u4FDD\u6301\u8282\u594F",
          "\u6D17\u6700\u591A\u7684\u8D62"
        ],
        minPlayers: 2,
        tags: [
          "competitive",
          "seated",
          "food"
        ],
        options: {
          seconds: 20,
          gesture: "alternate",
          runner: "\u{1F37D}\uFE0F"
        },
        content: [],
        minutes: 1,
        ready: true
      },
      {
        id: "shake-boba",
        cat: "race",
        name: "Shake Santa's Bubble Tea",
        nameZh: "\u6447\u5723\u8BDE\u73CD\u5976",
        type: "mash",
        icon: "\u{1F9CB}",
        tagline: "Shaken, not stirred, less sugar",
        taglineZh: "\u8981\u6447\u7684\uFF0C\u5C11\u7CD6",
        rules: [
          "Hold your phone tight",
          "Shake until the timer ends",
          "Most shakes wins"
        ],
        rulesZh: [
          "\u628A\u624B\u673A\u6293\u7D27",
          "\u4E00\u76F4\u6447\u5230\u65F6\u95F4\u5230",
          "\u6447\u6700\u591A\u4E0B\u7684\u8D62"
        ],
        minPlayers: 2,
        tags: [
          "crazy",
          "seated",
          "food"
        ],
        options: {
          seconds: 15,
          gesture: "shake",
          runner: "\u{1F9CB}"
        },
        content: [],
        minutes: 1,
        ready: true
      },
      {
        id: "midnight-fridge",
        cat: "race",
        name: "Santa's Midnight Fridge",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u534A\u591C\u5077\u5403",
        type: "mash",
        icon: "\u{1F9CA}",
        tagline: "The turkey is right there. So is Mum.",
        taglineZh: "\u706B\u9E21\u5C31\u5728\u90A3\u91CC\uFF0C\u5988\u5988\u4E5F\u662F",
        rules: [
          "Tap to creep to the fridge",
          "Freeze when the light turns on",
          "First to the leftovers wins"
        ],
        rulesZh: [
          "\u70B9\u624B\u673A\u6E9C\u53BB\u51B0\u7BB1",
          "\u706F\u4EAE\u5C31\u4E0D\u80FD\u52A8",
          "\u5148\u5403\u5230\u7684\u8D62"
        ],
        minPlayers: 2,
        tags: [
          "easy",
          "funny",
          "seated",
          "food",
          "family"
        ],
        options: {
          seconds: 35,
          gesture: "tap",
          redLight: true,
          runner: "\u{1F92B}"
        },
        content: [],
        minutes: 1,
        ready: true
      },
      {
        id: "mosquito-night",
        cat: "race",
        name: "Silent Night, One Mosquito",
        nameZh: "\u5E73\u5B89\u591C\u4E00\u53EA\u868A\u5B50",
        type: "react",
        icon: "\u{1F99F}",
        tagline: "All is calm, until 3 AM",
        taglineZh: "\u5E73\u5B89\u65E0\u4E8B\uFF0C\u76F4\u5230\u534A\u591C\u4E09\u70B9",
        rules: [
          "Many things fly past the TV",
          "Tap when you see the mosquito",
          "Fastest slap wins"
        ],
        rulesZh: [
          "\u7535\u89C6\u4E0A\u98DE\u8FC7\u5F88\u591A\u4E1C\u897F",
          "\u770B\u5230\u868A\u5B50\u5C31\u62CD",
          "\u6700\u5FEB\u62CD\u5230\u7684\u8D62"
        ],
        minPlayers: 2,
        tags: [
          "competitive",
          "easy",
          "seated",
          "animals",
          "local"
        ],
        options: {
          rounds: 7,
          target: "\u{1F99F}",
          decoys: [
            "\u{1F98B}",
            "\u{1F41D}",
            "\u2744\uFE0F",
            "\u{1F41C}",
            "\u{1F41E}"
          ]
        },
        content: [],
        minutes: 1,
        ready: true
      },
      {
        id: "green-light-sleigh",
        cat: "race",
        name: "Green Light, Go Rudolph!",
        nameZh: "\u7EFF\u706F\u4E86\u9C81\u9053\u592B\u5FEB\u8D70",
        type: "react",
        icon: "\u{1F7E2}",
        tagline: "The car behind will honk in 0.1 seconds",
        taglineZh: "\u540E\u9762\u7684\u8F660.1\u79D2\u540E\u4F1A\u6309\u5587\u53ED",
        rules: [
          "Rudolph waits at the traffic light",
          "Tap only when it turns green",
          "Fastest foot wins"
        ],
        rulesZh: [
          "\u9C81\u9053\u592B\u5728\u7B49\u7EA2\u7EFF\u706F",
          "\u7EFF\u706F\u624D\u53EF\u4EE5\u70B9",
          "\u6700\u5FEB\u8D77\u6B65\u7684\u8D62"
        ],
        minPlayers: 2,
        tags: [
          "competitive",
          "easy",
          "seated",
          "animals"
        ],
        options: {
          rounds: 7,
          target: "\u{1F7E2}",
          decoys: [
            "\u{1F534}",
            "\u{1F7E1}",
            "\u{1F7E0}",
            "\u{1F7E3}"
          ]
        },
        content: [],
        minutes: 1,
        ready: true
      },
      {
        id: "wifi-hunter",
        cat: "race",
        name: "Santa Needs WiFi",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u627E\u7F51\u7EDC",
        type: "react",
        icon: "\u{1F4F6}",
        tagline: "The kampung has one bar",
        taglineZh: "\u4E61\u4E0B\u53EA\u6709\u4E00\u683C",
        rules: [
          "Symbols flash on the TV",
          "Tap when the signal appears",
          "Fastest to connect wins"
        ],
        rulesZh: [
          "\u7535\u89C6\u95EA\u51FA\u4E0D\u540C\u7B26\u53F7",
          "\u4FE1\u53F7\u51FA\u73B0\u5C31\u70B9",
          "\u6700\u5FEB\u8FDE\u4E0A\u7684\u8D62"
        ],
        minPlayers: 2,
        tags: [
          "competitive",
          "funny",
          "seated",
          "family",
          "local"
        ],
        options: {
          rounds: 7,
          target: "\u{1F4F6}",
          decoys: [
            "\u{1F4F5}",
            "\u{1F50B}",
            "\u{1F515}",
            "\u{1F4F4}",
            "\u{1F4DE}"
          ]
        },
        content: [],
        minutes: 1,
        ready: true
      },
      {
        id: "half-boiled-egg",
        cat: "race",
        name: "Santa's Half-Boiled Egg",
        nameZh: "\u5723\u8BDE\u534A\u751F\u719F\u86CB",
        type: "timing",
        icon: "\u{1F95A}",
        tagline: "One second late and it is a hard-boiled egg",
        taglineZh: "\u8FDF\u4E00\u79D2\u5C31\u53D8\u5168\u719F",
        rules: [
          "The TV says how long to cook",
          "Count in your head, then tap",
          "Closest to perfect wins"
        ],
        rulesZh: [
          "\u7535\u89C6\u8BF4\u8981\u716E\u51E0\u79D2",
          "\u5FC3\u91CC\u6570\uFF0C\u65F6\u95F4\u5230\u5C31\u70B9",
          "\u6700\u63A5\u8FD1\u7684\u8D62"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "seated",
          "food",
          "local"
        ],
        options: {
          rounds: 4
        },
        content: [
          {
            q: "Runny egg: 5 seconds\n\u5F88\u751F\u7684\u86CB\uFF1A5 \u79D2",
            seconds: 5
          },
          {
            q: "Kopitiam egg: 7 seconds\n\u5496\u5561\u5E97\u7684\u86CB\uFF1A7 \u79D2",
            seconds: 7
          },
          {
            q: "Santa's egg: 9 seconds\n\u5723\u8BDE\u8001\u4EBA\u7684\u86CB\uFF1A9 \u79D2",
            seconds: 9
          },
          {
            q: "Grandpa's egg: 6 seconds\n\u963F\u516C\u7684\u86CB\uFF1A6 \u79D2",
            seconds: 6
          },
          {
            q: "Rudolph's egg: 4 seconds\n\u9C81\u9053\u592B\u7684\u86CB\uFF1A4 \u79D2",
            seconds: 4
          },
          {
            q: "Auntie's egg: 11 seconds\n\u5B89\u5A23\u7684\u86CB\uFF1A11 \u79D2",
            seconds: 11
          },
          {
            q: "Lucky egg: 8 seconds\n\u5E78\u8FD0\u86CB\uFF1A8 \u79D2",
            seconds: 8
          },
          {
            q: "Forgotten egg: 13 seconds\n\u5FD8\u8BB0\u7684\u86CB\uFF1A13 \u79D2",
            seconds: 13
          }
        ],
        minutes: 2,
        ready: true
      },
      {
        id: "new-year-countdown",
        cat: "race",
        name: "Practice the Countdown",
        nameZh: "\u5012\u6570\u7EC3\u4E60",
        type: "timing",
        icon: "\u{1F386}",
        tagline: "We always shout too early",
        taglineZh: "\u6BCF\u5E74\u90FD\u592A\u65E9\u558A",
        rules: [
          "Count down with the TV in your head",
          "Tap at exactly zero",
          "Closest to midnight wins"
        ],
        rulesZh: [
          "\u5728\u5FC3\u91CC\u8DDF\u7740\u5012\u6570",
          "\u521A\u597D\u5230\u96F6\u65F6\u70B9",
          "\u6700\u63A5\u8FD1\u5348\u591C\u7684\u8D62"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "seated"
        ],
        options: {
          rounds: 4
        },
        content: [
          {
            q: "10, 9, 8... tap at zero: 10 seconds\n10\u30019\u30018\u2026\u2026\u6570\u5230\u96F6\u5C31\u70B9\uFF1A10 \u79D2",
            seconds: 10
          },
          {
            q: "Quick one: 3 seconds\n\u5FEB\u7684\uFF1A3 \u79D2",
            seconds: 3
          },
          {
            q: "The lift door is closing: 5 seconds\n\u7535\u68AF\u95E8\u8981\u5173\u4E86\uFF1A5 \u79D2",
            seconds: 5
          },
          {
            q: "Mum counts to three, slowly: 6 seconds\n\u5988\u5988\u6162\u6162\u6570\u5230\u4E09\uFF1A6 \u79D2",
            seconds: 6
          },
          {
            q: "Fireworks fuse: 7 seconds\n\u70DF\u82B1\u70B9\u706B\uFF1A7 \u79D2",
            seconds: 7
          },
          {
            q: "Hold for the group photo: 4 seconds\n\u62CD\u5168\u5BB6\u798F\u522B\u52A8\uFF1A4 \u79D2",
            seconds: 4
          },
          {
            q: "Santa on the roof: 12 seconds\n\u5723\u8BDE\u8001\u4EBA\u5728\u5C4B\u9876\uFF1A12 \u79D2",
            seconds: 12
          },
          {
            q: "Traffic light: 9 seconds\n\u7EA2\u7EFF\u706F\uFF1A9 \u79D2",
            seconds: 9
          }
        ],
        minutes: 2,
        ready: true
      },
      {
        id: "crying-baby",
        cat: "race",
        name: "Pass the Crying Baby",
        nameZh: "\u5B9D\u5B9D\u54ED\u4E86\u5FEB\u4F20",
        type: "hot",
        icon: "\u{1F476}",
        tagline: "So cute. Take. Take!",
        taglineZh: "\u597D\u53EF\u7231\uFF0C\u7ED9\u4F60\u62B1\uFF0C\u5FEB\u62B1\uFF01",
        rules: [
          "The baby lands on someone's phone",
          "Tap to pass to the next relative",
          "Holding when it cries? You lose"
        ],
        rulesZh: [
          "\u5B9D\u5B9D\u4F1A\u8DF3\u5230\u67D0\u4EBA\u7684\u624B\u673A",
          "\u70B9\u4E00\u4E0B\u4F20\u7ED9\u4E0B\u4E00\u4F4D\u4EB2\u621A",
          "\u54ED\u7684\u65F6\u5019\u62B1\u7740\u5C31\u8F93"
        ],
        minPlayers: 3,
        tags: [
          "easy",
          "funny",
          "seated"
        ],
        options: {
          rounds: 4,
          item: "\u{1F476}",
          min: 7,
          max: 18
        },
        content: [],
        minutes: 2,
        ready: true
      },
      {
        id: "hot-tangyuan",
        cat: "race",
        name: "Too Hot Tang Yuan",
        nameZh: "\u6C64\u5706\u597D\u70EB",
        type: "hot",
        icon: "\u{1F361}",
        tagline: "Never bite it in one go",
        taglineZh: "\u5343\u4E07\u522B\u4E00\u53E3\u54AC\u4E0B\u53BB",
        rules: [
          "A boiling tang yuan jumps around",
          "Tap to blow it to someone else",
          "It bursts on you? You lose"
        ],
        rulesZh: [
          "\u6EDA\u70EB\u7684\u6C64\u5706\u8DF3\u6765\u8DF3\u53BB",
          "\u70B9\u4E00\u4E0B\u5439\u7ED9\u522B\u4EBA",
          "\u5728\u4F60\u624B\u4E0A\u7206\u6D46\u5C31\u8F93"
        ],
        minPlayers: 3,
        tags: [
          "competitive",
          "seated",
          "food"
        ],
        options: {
          rounds: 4,
          item: "\u{1F361}",
          min: 6,
          max: 16
        },
        content: [],
        minutes: 2,
        ready: true
      },
      {
        id: "call-them-right",
        cat: "quiz",
        name: "Call the Relatives Right",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u53EB\u9519\u4EB2\u621A",
        type: "choice",
        icon: "\u{1F468}\u200D\u{1F469}\u200D\u{1F467}\u200D\u{1F466}",
        tagline: "Santa calls everyone Uncle. We cannot.",
        taglineZh: "\u5723\u8BDE\u8001\u4EBA\u53EF\u4EE5\u4E71\u53EB\uFF0C\u6211\u4EEC\u4E0D\u884C",
        rules: [
          "The TV describes a relative",
          "Tap the correct title",
          "Fast and right scores more"
        ],
        rulesZh: [
          "\u7535\u89C6\u63CF\u8FF0\u4E00\u4F4D\u4EB2\u621A",
          "\u70B9\u5BF9\u7684\u79F0\u547C",
          "\u53C8\u5FEB\u53C8\u5BF9\u5206\u6570\u9AD8"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "seated",
          "chinese",
          "family"
        ],
        options: {
          rounds: 6,
          seconds: 14
        },
        content: [
          {
            q: "Mum's brother\n\u5988\u5988\u7684\u54E5\u54E5\u6216\u5F1F\u5F1F",
            options: [
              "\u8205\u8205",
              "\u4F2F\u4F2F",
              "\u59D1\u4E08",
              "\u53D4\u53D4"
            ],
            answer: 0
          },
          {
            q: "Dad's sister\n\u7238\u7238\u7684\u59D0\u59D0\u6216\u59B9\u59B9",
            options: [
              "\u5A76\u5A76",
              "\u8205\u6BCD",
              "\u59D1\u59D1",
              "\u963F\u59E8"
            ],
            answer: 2
          },
          {
            q: "Dad's older brother\n\u7238\u7238\u7684\u54E5\u54E5",
            options: [
              "\u53D4\u53D4",
              "\u8205\u8205",
              "\u59E8\u4E08",
              "\u4F2F\u4F2F"
            ],
            answer: 3
          },
          {
            q: "Dad's younger brother\n\u7238\u7238\u7684\u5F1F\u5F1F",
            options: [
              "\u8205\u8205",
              "\u53D4\u53D4",
              "\u59D1\u4E08",
              "\u4F2F\u4F2F"
            ],
            answer: 1
          },
          {
            q: "Wife of Dad's younger brother\n\u7238\u7238\u5F1F\u5F1F\u7684\u592A\u592A",
            options: [
              "\u5A76\u5A76",
              "\u59D1\u59D1",
              "\u8205\u6BCD",
              "\u4F2F\u6BCD"
            ],
            answer: 0
          },
          {
            q: "Wife of Dad's older brother\n\u7238\u7238\u54E5\u54E5\u7684\u592A\u592A",
            options: [
              "\u8205\u6BCD",
              "\u4F2F\u6BCD",
              "\u5A76\u5A76",
              "\u59E8\u5988"
            ],
            answer: 1
          },
          {
            q: "Wife of Mum's brother\n\u5988\u5988\u5144\u5F1F\u7684\u592A\u592A",
            options: [
              "\u5A76\u5A76",
              "\u4F2F\u6BCD",
              "\u8205\u6BCD",
              "\u59D1\u59D1"
            ],
            answer: 2
          },
          {
            q: "Husband of Dad's sister\n\u7238\u7238\u59D0\u59B9\u7684\u4E08\u592B",
            options: [
              "\u8205\u8205",
              "\u4F2F\u4F2F",
              "\u59D1\u4E08",
              "\u59E8\u4E08"
            ],
            answer: 2
          },
          {
            q: "Husband of Mum's sister\n\u5988\u5988\u59D0\u59B9\u7684\u4E08\u592B",
            options: [
              "\u59E8\u4E08",
              "\u53D4\u53D4",
              "\u59D1\u4E08",
              "\u8205\u8205"
            ],
            answer: 0
          },
          {
            q: "Mum's father\n\u5988\u5988\u7684\u7238\u7238",
            options: [
              "\u8205\u516C",
              "\u7237\u7237",
              "\u4F2F\u516C",
              "\u5916\u516C"
            ],
            answer: 3
          },
          {
            q: "Older sister's husband\n\u59D0\u59D0\u7684\u4E08\u592B",
            options: [
              "\u8868\u54E5",
              "\u59B9\u592B",
              "\u59E8\u4E08",
              "\u59D0\u592B"
            ],
            answer: 3
          },
          {
            q: "Older brother's wife\n\u54E5\u54E5\u7684\u592A\u592A",
            options: [
              "\u5F1F\u5AB3",
              "\u8868\u59D0",
              "\u5AC2\u5AC2",
              "\u5A76\u5A76"
            ],
            answer: 2
          },
          {
            q: "Younger sister's husband\n\u59B9\u59B9\u7684\u4E08\u592B",
            options: [
              "\u59D0\u592B",
              "\u59D1\u4E08",
              "\u59B9\u592B",
              "\u5802\u5F1F"
            ],
            answer: 2
          },
          {
            q: "Your brother's son\n\u54E5\u54E5\u6216\u5F1F\u5F1F\u7684\u513F\u5B50",
            options: [
              "\u5916\u7525",
              "\u4F84\u513F",
              "\u8868\u5F1F",
              "\u5B59\u5B50"
            ],
            answer: 1
          },
          {
            q: "Your sister's son\n\u59D0\u59D0\u6216\u59B9\u59B9\u7684\u513F\u5B50",
            options: [
              "\u5B59\u5B50",
              "\u5916\u7525",
              "\u5802\u5F1F",
              "\u4F84\u513F"
            ],
            answer: 1
          }
        ],
        minutes: 3,
        ready: true
      },
      {
        id: "grandpa-sayings",
        cat: "quiz",
        name: "Finish Grandpa's Saying",
        nameZh: "\u963F\u516C\u7684\u6B47\u540E\u8BED",
        type: "choice",
        icon: "\u{1F474}",
        tagline: "Grandpa says half, Santa is confused",
        taglineZh: "\u963F\u516C\u8BB2\u4E00\u534A\uFF0C\u5723\u8BDE\u8001\u4EBA\u542C\u4E0D\u61C2",
        rules: [
          "The TV shows the first half",
          "Tap the right second half",
          "Ask Grandpa? Not allowed"
        ],
        rulesZh: [
          "\u7535\u89C6\u51FA\u73B0\u4E0A\u534A\u53E5",
          "\u70B9\u5BF9\u4E0B\u534A\u53E5",
          "\u4E0D\u53EF\u4EE5\u95EE\u963F\u516C"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "seated",
          "chinese"
        ],
        options: {
          rounds: 5,
          seconds: 15
        },
        content: [
          {
            q: "\u54D1\u5DF4\u5403\u9EC4\u8FDE \u2014\u2014",
            options: [
              "\u6CA1\u5B89\u597D\u5FC3",
              "\u6709\u82E6\u8BF4\u4E0D\u51FA",
              "\u613F\u8005\u4E0A\u94A9",
              "\u7167\u65E7(\u8205)"
            ],
            answer: 1
          },
          {
            q: "\u6CE5\u83E9\u8428\u8FC7\u6C5F \u2014\u2014",
            options: [
              "\u8282\u8282\u9AD8",
              "\u81EA\u8EAB\u96BE\u4FDD",
              "\u6CA1\u5B89\u597D\u5FC3",
              "\u613F\u8005\u4E0A\u94A9"
            ],
            answer: 1
          },
          {
            q: "\u516B\u4ED9\u8FC7\u6D77 \u2014\u2014",
            options: [
              "\u91CC\u5916\u4E0D\u662F\u4EBA",
              "\u6CA1\u5B89\u597D\u5FC3",
              "\u613F\u8005\u4E0A\u94A9",
              "\u5404\u663E\u795E\u901A"
            ],
            answer: 3
          },
          {
            q: "\u732A\u516B\u6212\u7167\u955C\u5B50 \u2014\u2014",
            options: [
              "\u5404\u663E\u795E\u901A",
              "\u91CC\u5916\u4E0D\u662F\u4EBA",
              "\u6709\u53BB\u65E0\u56DE",
              "\u7167\u65E7(\u8205)"
            ],
            answer: 1
          },
          {
            q: "\u829D\u9EBB\u5F00\u82B1 \u2014\u2014",
            options: [
              "\u613F\u8005\u4E0A\u94A9",
              "\u8282\u8282\u9AD8",
              "\u4EBA\u4EBA\u558A\u6253",
              "\u81EA\u8EAB\u96BE\u4FDD"
            ],
            answer: 1
          },
          {
            q: "\u8001\u9F20\u8FC7\u8857 \u2014\u2014",
            options: [
              "\u4EBA\u4EBA\u558A\u6253",
              "\u5404\u663E\u795E\u901A",
              "\u6CA1\u5B89\u597D\u5FC3",
              "\u81EA\u8EAB\u96BE\u4FDD"
            ],
            answer: 0
          },
          {
            q: "\u72D7\u62FF\u8017\u5B50 \u2014\u2014",
            options: [
              "\u4E00\u573A\u7A7A",
              "\u6709\u82E6\u8BF4\u4E0D\u51FA",
              "\u7167\u65E7(\u8205)",
              "\u591A\u7BA1\u95F2\u4E8B"
            ],
            answer: 3
          },
          {
            q: "\u7AF9\u7BEE\u6253\u6C34 \u2014\u2014",
            options: [
              "\u5404\u663E\u795E\u901A",
              "\u613F\u8005\u4E0A\u94A9",
              "\u4E00\u573A\u7A7A",
              "\u6709\u53BB\u65E0\u56DE"
            ],
            answer: 2
          },
          {
            q: "\u59DC\u592A\u516C\u9493\u9C7C \u2014\u2014",
            options: [
              "\u613F\u8005\u4E0A\u94A9",
              "\u6709\u82E6\u8BF4\u4E0D\u51FA",
              "\u6CA1\u5B89\u597D\u5FC3",
              "\u6709\u53BB\u65E0\u56DE"
            ],
            answer: 0
          },
          {
            q: "\u9EC4\u9F20\u72FC\u7ED9\u9E21\u62DC\u5E74 \u2014\u2014",
            options: [
              "\u6CA1\u5B89\u597D\u5FC3",
              "\u81EA\u8EAB\u96BE\u4FDD",
              "\u6709\u82E6\u8BF4\u4E0D\u51FA",
              "\u6709\u53BB\u65E0\u56DE"
            ],
            answer: 0
          },
          {
            q: "\u8089\u5305\u5B50\u6253\u72D7 \u2014\u2014",
            options: [
              "\u6709\u82E6\u8BF4\u4E0D\u51FA",
              "\u7167\u65E7(\u8205)",
              "\u91CC\u5916\u4E0D\u662F\u4EBA",
              "\u6709\u53BB\u65E0\u56DE"
            ],
            answer: 3
          },
          {
            q: "\u5916\u7525\u6253\u706F\u7B3C \u2014\u2014",
            options: [
              "\u7167\u65E7(\u8205)",
              "\u4E00\u573A\u7A7A",
              "\u4EBA\u4EBA\u558A\u6253",
              "\u6709\u53BB\u65E0\u56DE"
            ],
            answer: 0
          }
        ],
        minutes: 2,
        ready: true
      },
      {
        id: "number-codes",
        cat: "quiz",
        name: "Santa Got a Text: 520",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u6536\u5230520",
        type: "choice",
        icon: "\u{1F522}",
        tagline: "He thought it was the price",
        taglineZh: "\u4ED6\u4EE5\u4E3A\u662F\u4EF7\u94B1",
        rules: [
          "The TV shows a number code",
          "Tap what it really means",
          "Older ones, ask a teenager after"
        ],
        rulesZh: [
          "\u7535\u89C6\u51FA\u73B0\u6570\u5B57\u5BC6\u7801",
          "\u70B9\u5B83\u771F\u6B63\u7684\u610F\u601D",
          "\u957F\u8F88\u8F93\u4E86\u518D\u95EE\u5E74\u8F7B\u4EBA"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "funny",
          "calm",
          "seated",
          "chinese",
          "money"
        ],
        options: {
          rounds: 5,
          seconds: 12
        },
        content: [
          {
            q: "520",
            options: [
              "I love you\n\u6211\u7231\u4F60",
              "I am hungry\n\u6211\u997F\u4E86",
              "Good night\n\u665A\u5B89",
              "Go home\n\u56DE\u5BB6"
            ],
            answer: 0
          },
          {
            q: "1314",
            options: [
              "No money\n\u6CA1\u94B1",
              "Same same\n\u4E00\u6837",
              "Hurry up\n\u5FEB\u4E00\u70B9",
              "Forever\n\u4E00\u751F\u4E00\u4E16"
            ],
            answer: 3
          },
          {
            q: "88",
            options: [
              "Eat, eat\n\u5403\u5403",
              "Dad, Dad\n\u7238\u7238",
              "Hug hug\n\u62B1\u62B1",
              "Bye bye\n\u62DC\u62DC"
            ],
            answer: 3
          },
          {
            q: "168",
            options: [
              "Lost my way\n\u8FF7\u8DEF\u4E86",
              "Prosper all the way\n\u4E00\u8DEF\u53D1",
              "Going to sleep\n\u53BB\u7761\u89C9",
              "One bowl of rice\n\u4E00\u7897\u996D"
            ],
            answer: 1
          },
          {
            q: "666",
            options: [
              "Very unlucky\n\u5F88\u5012\u9709",
              "Awesome!\n\u5389\u5BB3\uFF01",
              "So sleepy\n\u597D\u56F0",
              "Too full\n\u592A\u9971"
            ],
            answer: 1
          },
          {
            q: "995",
            options: [
              "Long time no see\n\u597D\u4E45\u4E0D\u89C1",
              "My turn\n\u8F6E\u5230\u6211",
              "Help me!\n\u6551\u6551\u6211\uFF01",
              "Drink soup\n\u559D\u6C64"
            ],
            answer: 2
          },
          {
            q: "555",
            options: [
              "Snoring\n\u6253\u547C",
              "Crying\n\u545C\u545C\u545C",
              "Laughing\n\u54C8\u54C8\u54C8",
              "Clapping\n\u9F13\u638C"
            ],
            answer: 1
          },
          {
            q: "7456",
            options: [
              "I miss you\n\u6211\u60F3\u4F60",
              "Dinner time\n\u5403\u996D\u4E86",
              "I am so angry\n\u6C14\u6B7B\u6211\u4E86",
              "Never mind\n\u7B97\u4E86"
            ],
            answer: 2
          },
          {
            q: "5201314",
            options: [
              "Love you forever\n\u6211\u7231\u4F60\u4E00\u751F\u4E00\u4E16",
              "Wrong number\n\u6253\u9519\u4E86",
              "My phone number\n\u6211\u7684\u7535\u8BDD",
              "Call me back\n\u6253\u7ED9\u6211"
            ],
            answer: 0
          },
          {
            q: "9494",
            options: [
              "No, no\n\u4E0D\u8981\u4E0D\u8981",
              "Go, go\n\u8D70\u8D70",
              "Exactly, exactly\n\u5C31\u662F\u5C31\u662F",
              "Wait, wait\n\u7B49\u7B49"
            ],
            answer: 2
          }
        ],
        minutes: 2,
        ready: true
      },
      {
        id: "kuih-or-town",
        cat: "quiz",
        name: "Kuih or Town, Santa?",
        nameZh: "\u7CD5\u70B9\u8FD8\u662F\u5730\u540D",
        type: "choice",
        icon: "\u{1F7E9}",
        tagline: "Santa parked in Seri Muka",
        taglineZh: "\u5723\u8BDE\u8001\u4EBA\u8BF4\u4ED6\u505C\u5728 Seri Muka",
        rules: [
          "A name appears on the TV",
          "Is it a kuih or a town?",
          "Tap fast; wrong gets nothing"
        ],
        rulesZh: [
          "\u7535\u89C6\u51FA\u73B0\u4E00\u4E2A\u540D\u5B57",
          "\u662F\u7CD5\u70B9\u8FD8\u662F\u5730\u65B9\uFF1F",
          "\u5FEB\u70B9\uFF0C\u9519\u4E86\u6CA1\u5206"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "funny",
          "calm",
          "seated",
          "food",
          "local"
        ],
        options: {
          rounds: 7,
          seconds: 8
        },
        content: [
          {
            q: "Seri Muka?",
            options: [
              "Kuih\n\u7CD5\u70B9",
              "Town\n\u5730\u65B9"
            ],
            answer: 0
          },
          {
            q: "Kampar?",
            options: [
              "Kuih\n\u7CD5\u70B9",
              "Town\n\u5730\u65B9"
            ],
            answer: 1
          },
          {
            q: "Talam?",
            options: [
              "Town\n\u5730\u65B9",
              "Kuih\n\u7CD5\u70B9"
            ],
            answer: 1
          },
          {
            q: "Sitiawan?",
            options: [
              "Kuih\n\u7CD5\u70B9",
              "Town\n\u5730\u65B9"
            ],
            answer: 1
          },
          {
            q: "Bingka?",
            options: [
              "Town\n\u5730\u65B9",
              "Kuih\n\u7CD5\u70B9"
            ],
            answer: 1
          },
          {
            q: "Kulim?",
            options: [
              "Town\n\u5730\u65B9",
              "Kuih\n\u7CD5\u70B9"
            ],
            answer: 0
          },
          {
            q: "Kaswi?",
            options: [
              "Town\n\u5730\u65B9",
              "Kuih\n\u7CD5\u70B9"
            ],
            answer: 1
          },
          {
            q: "Bidor?",
            options: [
              "Town\n\u5730\u65B9",
              "Kuih\n\u7CD5\u70B9"
            ],
            answer: 0
          },
          {
            q: "Lompang?",
            options: [
              "Town\n\u5730\u65B9",
              "Kuih\n\u7CD5\u70B9"
            ],
            answer: 1
          },
          {
            q: "Mersing?",
            options: [
              "Town\n\u5730\u65B9",
              "Kuih\n\u7CD5\u70B9"
            ],
            answer: 0
          },
          {
            q: "Ondeh-Ondeh?",
            options: [
              "Town\n\u5730\u65B9",
              "Kuih\n\u7CD5\u70B9"
            ],
            answer: 1
          },
          {
            q: "Muar?",
            options: [
              "Town\n\u5730\u65B9",
              "Kuih\n\u7CD5\u70B9"
            ],
            answer: 0
          },
          {
            q: "Ketayap?",
            options: [
              "Kuih\n\u7CD5\u70B9",
              "Town\n\u5730\u65B9"
            ],
            answer: 0
          },
          {
            q: "Segamat?",
            options: [
              "Town\n\u5730\u65B9",
              "Kuih\n\u7CD5\u70B9"
            ],
            answer: 0
          }
        ],
        minutes: 2,
        ready: true
      },
      {
        id: "light-pattern",
        cat: "quiz",
        name: "Fix the Christmas Lights",
        nameZh: "\u5723\u8BDE\u706F\u89C4\u5F8B",
        type: "choice",
        icon: "\u{1F4A1}",
        tagline: "One bulb is missing, the auntie is watching",
        taglineZh: "\u5C11\u4E86\u4E00\u7C92\u706F\uFF0C\u5B89\u5A23\u5728\u770B",
        rules: [
          "A row of lights has a pattern",
          "Work out what comes next",
          "Fast and right scores more"
        ],
        rulesZh: [
          "\u4E00\u6392\u706F\u6709\u89C4\u5F8B",
          "\u60F3\u60F3\u4E0B\u4E00\u4E2A\u662F\u4EC0\u4E48",
          "\u53C8\u5FEB\u53C8\u5BF9\u5206\u6570\u9AD8"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "easy",
          "seated",
          "family"
        ],
        options: {
          rounds: 6,
          seconds: 14
        },
        content: [
          {
            q: "\u{1F385}\u{1F384}\u{1F385}\u{1F384}\u{1F385} \u2753\nWhat comes next?\n\u4E0B\u4E00\u4E2A\u662F\u4EC0\u4E48\uFF1F",
            options: [
              "\u{1F381}",
              "\u{1F384}",
              "\u{1F385}",
              "\u2B50"
            ],
            answer: 1
          },
          {
            q: "\u{1F534}\u{1F534}\u{1F7E2}\u{1F534}\u{1F534} \u2753\nWhat comes next?\n\u4E0B\u4E00\u4E2A\u662F\u4EC0\u4E48\uFF1F",
            options: [
              "\u{1F7E1}",
              "\u{1F7E2}",
              "\u{1F535}",
              "\u{1F534}"
            ],
            answer: 1
          },
          {
            q: "\u26C4\u26C4\u{1F98C}\u{1F98C}\u{1F381} \u2753\nWhat comes next?\n\u4E0B\u4E00\u4E2A\u662F\u4EC0\u4E48\uFF1F",
            options: [
              "\u26C4",
              "\u{1F98C}",
              "\u{1F385}",
              "\u{1F381}"
            ],
            answer: 3
          },
          {
            q: "\u{1F9E7}\u{1F34A}\u{1F34A}\u{1F9E7}\u{1F34A}\u{1F34A} \u2753\nWhat comes next?\n\u4E0B\u4E00\u4E2A\u662F\u4EC0\u4E48\uFF1F",
            options: [
              "\u{1F381}",
              "\u{1F9E7}",
              "\u{1F3EE}",
              "\u{1F34A}"
            ],
            answer: 1
          },
          {
            q: "\u2B50\u{1F514}\u{1F384}\u2B50\u{1F514} \u2753\nWhat comes next?\n\u4E0B\u4E00\u4E2A\u662F\u4EC0\u4E48\uFF1F",
            options: [
              "\u{1F514}",
              "\u{1F384}",
              "\u2744\uFE0F",
              "\u2B50"
            ],
            answer: 1
          },
          {
            q: "\u{1F962}\u{1F35C}\u{1F375}\u{1F962}\u{1F35C}\u{1F375}\u{1F962} \u2753\nWhat comes next?\n\u4E0B\u4E00\u4E2A\u662F\u4EC0\u4E48\uFF1F",
            options: [
              "\u{1F35C}",
              "\u{1F962}",
              "\u{1F35A}",
              "\u{1F375}"
            ],
            answer: 0
          },
          {
            q: "\u{1F400}\u{1F402}\u{1F405} \u2753\nWhat comes next?\n\u4E0B\u4E00\u4E2A\u662F\u4EC0\u4E48\uFF1F",
            options: [
              "\u{1F40E}",
              "\u{1F40D}",
              "\u{1F409}",
              "\u{1F407}"
            ],
            answer: 3
          },
          {
            q: "\u2744\uFE0F\u{1F381}\u2744\uFE0F\u2744\uFE0F\u{1F381}\u2744\uFE0F\u2744\uFE0F\u2744\uFE0F \u2753\nWhat comes next?\n\u4E0B\u4E00\u4E2A\u662F\u4EC0\u4E48\uFF1F",
            options: [
              "\u2B50",
              "\u2744\uFE0F",
              "\u{1F381}",
              "\u{1F385}"
            ],
            answer: 2
          },
          {
            q: "\u{1F550}\u{1F551}\u{1F552} \u2753\nWhat comes next?\n\u4E0B\u4E00\u4E2A\u662F\u4EC0\u4E48\uFF1F",
            options: [
              "\u{1F553}",
              "\u{1F550}",
              "\u{1F555}",
              "\u{1F554}"
            ],
            answer: 0
          },
          {
            q: "\u{1F385}\u{1F98C}\u{1F98C}\u{1F385}\u{1F98C}\u{1F98C}\u{1F385}\u{1F98C} \u2753\nWhat comes next?\n\u4E0B\u4E00\u4E2A\u662F\u4EC0\u4E48\uFF1F",
            options: [
              "\u{1F98C}",
              "\u{1F385}",
              "\u{1F384}",
              "\u26C4"
            ],
            answer: 0
          },
          {
            q: "1\uFE0F\u20E32\uFE0F\u20E34\uFE0F\u20E3 \u2753\nWhat comes next?\n\u4E0B\u4E00\u4E2A\u662F\u4EC0\u4E48\uFF1F",
            options: [
              "7\uFE0F\u20E3",
              "6\uFE0F\u20E3",
              "5\uFE0F\u20E3",
              "8\uFE0F\u20E3"
            ],
            answer: 3
          },
          {
            q: "\u{1F357}\u{1F96C}\u{1F357}\u{1F357}\u{1F96C}\u{1F357}\u{1F357}\u{1F357} \u2753\nWhat comes next?\n\u4E0B\u4E00\u4E2A\u662F\u4EC0\u4E48\uFF1F",
            options: [
              "\u{1F96C}",
              "\u{1F357}",
              "\u{1F35C}",
              "\u{1F962}"
            ],
            answer: 0
          },
          {
            q: "\u{1F311}\u{1F313} \u2753\nWhat comes next?\n\u4E0B\u4E00\u4E2A\u662F\u4EC0\u4E48\uFF1F",
            options: [
              "\u{1F315}",
              "\u{1F313}",
              "\u{1F311}",
              "\u2B50"
            ],
            answer: 0
          },
          {
            q: "5\uFE0F\u20E34\uFE0F\u20E33\uFE0F\u20E32\uFE0F\u20E3 \u2753\nWhat comes next?\n\u4E0B\u4E00\u4E2A\u662F\u4EC0\u4E48\uFF1F",
            options: [
              "0\uFE0F\u20E3",
              "1\uFE0F\u20E3",
              "2\uFE0F\u20E3",
              "5\uFE0F\u20E3"
            ],
            answer: 1
          }
        ],
        minutes: 3,
        ready: true
      },
      {
        id: "wrong-character",
        cat: "quiz",
        name: "Santa Wrote It Wrong",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u5199\u9519\u5B57",
        type: "choice",
        icon: "\u270D\uFE0F",
        tagline: "His Chinese teacher is crying",
        taglineZh: "\u4ED6\u7684\u534E\u6587\u8001\u5E08\u54ED\u4E86",
        rules: [
          "Four greeting cards appear",
          "One has a wrong character",
          "Tap the wrong one first"
        ],
        rulesZh: [
          "\u51FA\u73B0\u56DB\u5F20\u8D3A\u5361",
          "\u5176\u4E2D\u4E00\u5F20\u6709\u9519\u5B57",
          "\u5148\u70B9\u51FA\u9519\u7684\u90A3\u5F20"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "seated",
          "chinese"
        ],
        options: {
          rounds: 6,
          seconds: 14
        },
        content: [
          {
            q: "Which card has a wrong character?\n\u54EA\u5F20\u8D3A\u5361\u5199\u9519\u5B57\uFF1F#1",
            options: [
              "\u5409\u7965\u5982\u610F",
              "\u5723\u65E6\u5FEB\u4E50",
              "\u51FA\u5165\u5E73\u5B89",
              "\u4E07\u4E8B\u5982\u610F"
            ],
            answer: 1
          },
          {
            q: "Which card has a wrong character?\n\u54EA\u5F20\u8D3A\u5361\u5199\u9519\u5B57\uFF1F#2",
            options: [
              "\u8D22\u6E90\u6EDA\u6EDA",
              "\u606D\u559C\u53D1\u6750",
              "\u4E07\u4E8B\u5982\u610F",
              "\u5FC3\u60F3\u4E8B\u6210"
            ],
            answer: 1
          },
          {
            q: "Which card has a wrong character?\n\u54EA\u5F20\u8D3A\u5361\u5199\u9519\u5B57\uFF1F#3",
            options: [
              "\u4E00\u5E06\u98CE\u987A",
              "\u5927\u5409\u5927\u5229",
              "\u5723\u8BDE\u5FEB\u4E50",
              "\u65B0\u5E74\u600F\u4E50"
            ],
            answer: 3
          },
          {
            q: "Which card has a wrong character?\n\u54EA\u5F20\u8D3A\u5361\u5199\u9519\u5B57\uFF1F#4",
            options: [
              "\u5927\u5409\u5927\u5229",
              "\u8EAB\u4F53\u5EFA\u5EB7",
              "\u606D\u559C\u53D1\u8D22",
              "\u8D22\u6E90\u6EDA\u6EDA"
            ],
            answer: 1
          },
          {
            q: "Which card has a wrong character?\n\u54EA\u5F20\u8D3A\u5361\u5199\u9519\u5B57\uFF1F#5",
            options: [
              "\u4E00\u5E06\u98CE\u987A",
              "\u4E07\u4E8B\u5982\u4E49",
              "\u6B65\u6B65\u9AD8\u5347",
              "\u8D22\u6E90\u6EDA\u6EDA"
            ],
            answer: 1
          },
          {
            q: "Which card has a wrong character?\n\u54EA\u5F20\u8D3A\u5361\u5199\u9519\u5B57\uFF1F#6",
            options: [
              "\u4E00\u51E1\u98CE\u987A",
              "\u5FC3\u60F3\u4E8B\u6210",
              "\u606D\u559C\u53D1\u8D22",
              "\u5409\u7965\u5982\u610F"
            ],
            answer: 0
          },
          {
            q: "Which card has a wrong character?\n\u54EA\u5F20\u8D3A\u5361\u5199\u9519\u5B57\uFF1F#7",
            options: [
              "\u4E00\u5E06\u98CE\u987A",
              "\u4E07\u4E8B\u5982\u610F",
              "\u5B66\u4E1A\u8FDB\u6B65",
              "\u751F\u65E5\u5757\u4E50"
            ],
            answer: 3
          },
          {
            q: "Which card has a wrong character?\n\u54EA\u5F20\u8D3A\u5361\u5199\u9519\u5B57\uFF1F#8",
            options: [
              "\u5FC3\u60F3\u4E8B\u6210",
              "\u5E73\u5B89\u559C\u4E50",
              "\u6B65\u6B65\u9AD8\u58F0",
              "\u8EAB\u4F53\u5065\u5EB7"
            ],
            answer: 2
          },
          {
            q: "Which card has a wrong character?\n\u54EA\u5F20\u8D3A\u5361\u5199\u9519\u5B57\uFF1F#9",
            options: [
              "\u5927\u5409\u5927\u529B",
              "\u5723\u8BDE\u5FEB\u4E50",
              "\u606D\u559C\u53D1\u8D22",
              "\u4E07\u4E8B\u5982\u610F"
            ],
            answer: 0
          },
          {
            q: "Which card has a wrong character?\n\u54EA\u5F20\u8D3A\u5361\u5199\u9519\u5B57\uFF1F#10",
            options: [
              "\u5FC3\u60F3\u4E8B\u57CE",
              "\u51FA\u5165\u5E73\u5B89",
              "\u5E73\u5B89\u559C\u4E50",
              "\u606D\u559C\u53D1\u8D22"
            ],
            answer: 0
          },
          {
            q: "Which card has a wrong character?\n\u54EA\u5F20\u8D3A\u5361\u5199\u9519\u5B57\uFF1F#11",
            options: [
              "\u4E07\u4E8B\u5982\u610F",
              "\u606D\u559C\u53D1\u8D22",
              "\u751F\u65E5\u5FEB\u4E50",
              "\u51FA\u5165\u5E73\u6309"
            ],
            answer: 3
          },
          {
            q: "Which card has a wrong character?\n\u54EA\u5F20\u8D3A\u5361\u5199\u9519\u5B57\uFF1F#12",
            options: [
              "\u624D\u6E90\u6EDA\u6EDA",
              "\u751F\u65E5\u5FEB\u4E50",
              "\u606D\u559C\u53D1\u8D22",
              "\u5723\u8BDE\u5FEB\u4E50"
            ],
            answer: 0
          },
          {
            q: "Which card has a wrong character?\n\u54EA\u5F20\u8D3A\u5361\u5199\u9519\u5B57\uFF1F#13",
            options: [
              "\u5B66\u4E1A\u8FDB\u5E03",
              "\u51FA\u5165\u5E73\u5B89",
              "\u5409\u7965\u5982\u610F",
              "\u5723\u8BDE\u5FEB\u4E50"
            ],
            answer: 0
          }
        ],
        minutes: 3,
        ready: true
      },
      {
        id: "santa-eta",
        cat: "quiz",
        name: "Santa Says 'On the Way'",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u8BF4\u5728\u8DEF\u4E0A\u4E86",
        type: "choice",
        icon: "\u{1F570}\uFE0F",
        tagline: "Malaysian on the way means still bathing",
        taglineZh: "\u5927\u9A6C\u7684\u5728\u8DEF\u4E0A\u5C31\u662F\u8FD8\u5728\u51B2\u51C9",
        rules: [
          "Santa says how long he needs",
          "Work out when he arrives",
          "Fast and right scores more"
        ],
        rulesZh: [
          "\u5723\u8BDE\u8001\u4EBA\u8BF4\u8FD8\u8981\u591A\u4E45",
          "\u7B97\u51FA\u4ED6\u51E0\u70B9\u5230",
          "\u53C8\u5FEB\u53C8\u5BF9\u5206\u6570\u9AD8"
        ],
        minPlayers: 1,
        tags: [
          "funny",
          "seated",
          "local"
        ],
        options: {
          rounds: 5,
          seconds: 18
        },
        content: [
          {
            q: "It is 7:45. Santa needs 30 minutes. He arrives at?\n\u73B0\u5728 7:45,\u5723\u8BDE\u8001\u4EBA\u8981 30 \u5206\u949F\u3002\u51E0\u70B9\u5230\uFF1F",
            options: [
              "9:15",
              "8:25",
              "8:15",
              "8:05"
            ],
            answer: 2
          },
          {
            q: "It is 9:50. Santa needs 25 minutes. He arrives at?\n\u73B0\u5728 9:50,\u5723\u8BDE\u8001\u4EBA\u8981 25 \u5206\u949F\u3002\u51E0\u70B9\u5230\uFF1F",
            options: [
              "10:15",
              "10:25",
              "10:05",
              "11:15"
            ],
            answer: 0
          },
          {
            q: "It is 6:40. Santa needs 45 minutes. He arrives at?\n\u73B0\u5728 6:40,\u5723\u8BDE\u8001\u4EBA\u8981 45 \u5206\u949F\u3002\u51E0\u70B9\u5230\uFF1F",
            options: [
              "8:25",
              "7:15",
              "7:35",
              "7:25"
            ],
            answer: 3
          },
          {
            q: "It is 8:35. Santa needs 50 minutes. He arrives at?\n\u73B0\u5728 8:35,\u5723\u8BDE\u8001\u4EBA\u8981 50 \u5206\u949F\u3002\u51E0\u70B9\u5230\uFF1F",
            options: [
              "9:25",
              "9:15",
              "10:25",
              "9:35"
            ],
            answer: 0
          },
          {
            q: "It is 10:55. Santa needs 20 minutes. He arrives at?\n\u73B0\u5728 10:55,\u5723\u8BDE\u8001\u4EBA\u8981 20 \u5206\u949F\u3002\u51E0\u70B9\u5230\uFF1F",
            options: [
              "12:15",
              "11:05",
              "11:25",
              "11:15"
            ],
            answer: 3
          },
          {
            q: "It is 5:30. Santa needs 95 minutes. He arrives at?\n\u73B0\u5728 5:30,\u5723\u8BDE\u8001\u4EBA\u8981 95 \u5206\u949F\u3002\u51E0\u70B9\u5230\uFF1F",
            options: [
              "7:05",
              "7:15",
              "8:05",
              "6:55"
            ],
            answer: 0
          },
          {
            q: "It is 11:15. Santa needs 40 minutes. He arrives at?\n\u73B0\u5728 11:15,\u5723\u8BDE\u8001\u4EBA\u8981 40 \u5206\u949F\u3002\u51E0\u70B9\u5230\uFF1F",
            options: [
              "11:55",
              "12:05",
              "11:45",
              "12:55"
            ],
            answer: 0
          },
          {
            q: "It is 7:20. Santa needs 75 minutes. He arrives at?\n\u73B0\u5728 7:20,\u5723\u8BDE\u8001\u4EBA\u8981 75 \u5206\u949F\u3002\u51E0\u70B9\u5230\uFF1F",
            options: [
              "9:35",
              "8:45",
              "8:35",
              "8:25"
            ],
            answer: 2
          },
          {
            q: "It is 9:10. Santa needs 55 minutes. He arrives at?\n\u73B0\u5728 9:10,\u5723\u8BDE\u8001\u4EBA\u8981 55 \u5206\u949F\u3002\u51E0\u70B9\u5230\uFF1F",
            options: [
              "10:05",
              "10:15",
              "9:55",
              "11:05"
            ],
            answer: 0
          },
          {
            q: "It is 8:45. Santa needs 90 minutes. He arrives at?\n\u73B0\u5728 8:45,\u5723\u8BDE\u8001\u4EBA\u8981 90 \u5206\u949F\u3002\u51E0\u70B9\u5230\uFF1F",
            options: [
              "10:15",
              "10:05",
              "11:15",
              "10:25"
            ],
            answer: 0
          },
          {
            q: "It is 6:55. Santa needs 35 minutes. He arrives at?\n\u73B0\u5728 6:55,\u5723\u8BDE\u8001\u4EBA\u8981 35 \u5206\u949F\u3002\u51E0\u70B9\u5230\uFF1F",
            options: [
              "8:30",
              "7:20",
              "7:40",
              "7:30"
            ],
            answer: 3
          },
          {
            q: "It is 10:25. Santa needs 50 minutes. He arrives at?\n\u73B0\u5728 10:25,\u5723\u8BDE\u8001\u4EBA\u8981 50 \u5206\u949F\u3002\u51E0\u70B9\u5230\uFF1F",
            options: [
              "12:15",
              "11:05",
              "11:25",
              "11:15"
            ],
            answer: 3
          }
        ],
        minutes: 3,
        ready: true
      },
      {
        id: "count-the-strokes",
        cat: "quiz",
        name: "How Many Strokes?",
        nameZh: "\u5723\u8BDE\u7B14\u753B\u738B",
        type: "number",
        icon: "\u{1F58C}\uFE0F",
        tagline: "Write it in the air, look silly",
        taglineZh: "\u5728\u7A7A\u4E2D\u5199\uFF0C\u6837\u5B50\u5F88\u597D\u7B11",
        rules: [
          "A Chinese word appears",
          "Count all its strokes",
          "Closest number wins"
        ],
        rulesZh: [
          "\u51FA\u73B0\u4E00\u4E2A\u8BCD",
          "\u6570\u4E00\u6570\u603B\u5171\u51E0\u753B",
          "\u6700\u63A5\u8FD1\u7684\u8D62"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "calm",
          "seated",
          "chinese"
        ],
        options: {
          rounds: 5,
          seconds: 22
        },
        content: [
          {
            q: "\u5723\u8BDE\nTotal strokes?\n\u603B\u5171\u51E0\u753B\uFF1F",
            answer: 13
          },
          {
            q: "\u7EA2\u5305\nTotal strokes?\n\u603B\u5171\u51E0\u753B\uFF1F",
            answer: 11
          },
          {
            q: "\u96EA\u4EBA\nTotal strokes?\n\u603B\u5171\u51E0\u753B\uFF1F",
            answer: 13
          },
          {
            q: "\u5723\u8BDE\u6811\nTotal strokes?\n\u603B\u5171\u51E0\u753B\uFF1F",
            answer: 22
          },
          {
            q: "\u9C7C\u9F99\nTotal strokes?\n\u603B\u5171\u51E0\u753B\uFF1F",
            answer: 13
          },
          {
            q: "\u798F\u661F\nTotal strokes?\n\u603B\u5171\u51E0\u753B\uFF1F",
            answer: 22
          },
          {
            q: "\u6625\u82B1\nTotal strokes?\n\u603B\u5171\u51E0\u753B\uFF1F",
            answer: 16
          },
          {
            q: "\u5BB6\u4EBA\nTotal strokes?\n\u603B\u5171\u51E0\u753B\uFF1F",
            answer: 12
          },
          {
            q: "\u732B\u9C7C\nTotal strokes?\n\u603B\u5171\u51E0\u753B\uFF1F",
            answer: 19
          },
          {
            q: "\u7C73\u996D\nTotal strokes?\n\u603B\u5171\u51E0\u753B\uFF1F",
            answer: 13
          },
          {
            q: "\u7EA2\u706F\nTotal strokes?\n\u603B\u5171\u51E0\u753B\uFF1F",
            answer: 12
          },
          {
            q: "\u9E21\u996D\nTotal strokes?\n\u603B\u5171\u51E0\u753B\uFF1F",
            answer: 14
          },
          {
            q: "\u793C\u5305\nTotal strokes?\n\u603B\u5171\u51E0\u753B\uFF1F",
            answer: 10
          },
          {
            q: "\u559C\u7231\nTotal strokes?\n\u603B\u5171\u51E0\u753B\uFF1F",
            answer: 22
          }
        ],
        minutes: 3,
        ready: true
      },
      {
        id: "days-until",
        cat: "quiz",
        name: "How Many More Days?",
        nameZh: "\u8FD8\u6709\u51E0\u5929",
        type: "number",
        icon: "\u{1F4C5}",
        tagline: "Rudolph is planning his leave",
        taglineZh: "\u9C81\u9053\u592B\u5728\u8BA1\u5212\u8BF7\u5047",
        rules: [
          "The TV names a special day",
          "Guess how many days from Christmas",
          "Closest number wins"
        ],
        rulesZh: [
          "\u7535\u89C6\u8BF4\u4E00\u4E2A\u7279\u522B\u7684\u65E5\u5B50",
          "\u731C\u79BB\u5723\u8BDE\u8282\u8FD8\u6709\u51E0\u5929",
          "\u6700\u63A5\u8FD1\u7684\u8D62"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "calm",
          "seated",
          "animals"
        ],
        options: {
          rounds: 4,
          seconds: 22
        },
        content: [
          {
            q: "From Christmas 2026 to Chinese New Year 2027?\n2026 \u5723\u8BDE\u5230 2027 \u519C\u5386\u65B0\u5E74\uFF1F",
            unit: "days",
            answer: 43
          },
          {
            q: "From Christmas to Valentine's Day?\n\u5723\u8BDE\u5230\u60C5\u4EBA\u8282\uFF1F",
            unit: "days",
            answer: 51
          },
          {
            q: "From Christmas 2026 to Chap Goh Meh 2027?\n2026 \u5723\u8BDE\u5230 2027 \u5143\u5BB5\u8282\uFF1F",
            unit: "days",
            answer: 57
          },
          {
            q: "From Christmas to Labour Day?\n\u5723\u8BDE\u5230\u52B3\u52A8\u8282\uFF1F",
            unit: "days",
            answer: 127
          },
          {
            q: "From Christmas 2026 to Merdeka 2027?\n2026 \u5723\u8BDE\u5230 2027 \u56FD\u5E86\u65E5\uFF1F",
            unit: "days",
            answer: 249
          },
          {
            q: "From Christmas to Malaysia Day?\n\u5723\u8BDE\u5230\u9A6C\u6765\u897F\u4E9A\u65E5\uFF1F",
            unit: "days",
            answer: 265
          },
          {
            q: "From Christmas to April Fools' Day?\n\u5723\u8BDE\u5230\u611A\u4EBA\u8282\uFF1F",
            unit: "days",
            answer: 97
          },
          {
            q: "From Christmas to the next Christmas Eve?\n\u5723\u8BDE\u5230\u4E0B\u4E00\u4E2A\u5E73\u5B89\u591C\uFF1F",
            unit: "days",
            answer: 364
          }
        ],
        minutes: 3,
        ready: true
      },
      {
        id: "santas-bill",
        cat: "quiz",
        name: "Add Up Santa's Bill",
        nameZh: "\u5E2E\u5723\u8BDE\u8001\u4EBA\u7B97\u8D26",
        type: "number",
        icon: "\u{1F9FE}",
        tagline: "The boss already added it in his head",
        taglineZh: "\u8001\u677F\u5FC3\u7B97\u65E9\u5C31\u7B97\u597D\u4E86",
        rules: [
          "A bill appears on the TV",
          "Add it up in your head",
          "Closest total wins"
        ],
        rulesZh: [
          "\u7535\u89C6\u51FA\u73B0\u4E00\u5F20\u8D26\u5355",
          "\u7528\u5FC3\u7B97\u52A0\u8D77\u6765",
          "\u6700\u63A5\u8FD1\u7684\u8D62"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "seated",
          "food",
          "money"
        ],
        options: {
          rounds: 4,
          seconds: 22
        },
        content: [
          {
            q: "Santa's bill: total?\n\u5723\u8BDE\u8001\u4EBA\u7684\u8D26\u5355\uFF0C\u603B\u5171\u591A\u5C11\uFF1F\nKopi \xD74 \u5496\u5561 \xD74 RM14\nSatay sauce refill \u52A0\u6C99\u7239\u9171 RM3\nSatay \xD720 \u6C99\u7239 \xD720 RM30\nYee sang \u635E\u751F RM78",
            unit: "RM",
            answer: 125
          },
          {
            q: "Santa's bill: total?\n\u5723\u8BDE\u8001\u4EBA\u7684\u8D26\u5355\uFF0C\u603B\u5171\u591A\u5C11\uFF1F\nRojak \u7F57\u60F9 RM9\nSatay sauce refill \u52A0\u6C99\u7239\u9171 RM3\nYee sang \u635E\u751F RM78\nSatay \xD720 \u6C99\u7239 \xD720 RM30",
            unit: "RM",
            answer: 120
          },
          {
            q: "Santa's bill: total?\n\u5723\u8BDE\u8001\u4EBA\u7684\u8D26\u5355\uFF0C\u603B\u5171\u591A\u5C11\uFF1F\nSatay sauce refill \u52A0\u6C99\u7239\u9171 RM3\nKopi \xD74 \u5496\u5561 \xD74 RM14\nLog cake \u6811\u6850\u86CB\u7CD5 RM88\nTurkey \u706B\u9E21 RM188",
            unit: "RM",
            answer: 293
          },
          {
            q: "Santa's bill: total?\n\u5723\u8BDE\u8001\u4EBA\u7684\u8D26\u5355\uFF0C\u603B\u5171\u591A\u5C11\uFF1F\nChar kuey teow \u7092\u7CBF\u6761 RM12\nLog cake \u6811\u6850\u86CB\u7CD5 RM88\nSteamed fish \u84B8\u9C7C RM68\nSatay \xD720 \u6C99\u7239 \xD720 RM30",
            unit: "RM",
            answer: 198
          },
          {
            q: "Santa's bill: total?\n\u5723\u8BDE\u8001\u4EBA\u7684\u8D26\u5355\uFF0C\u603B\u5171\u591A\u5C11\uFF1F\nRojak \u7F57\u60F9 RM9\nChar kuey teow \u7092\u7CBF\u6761 RM12\nTurkey \u706B\u9E21 RM188\nYee sang \u635E\u751F RM78",
            unit: "RM",
            answer: 287
          },
          {
            q: "Santa's bill: total?\n\u5723\u8BDE\u8001\u4EBA\u7684\u8D26\u5355\uFF0C\u603B\u5171\u591A\u5C11\uFF1F\nChar kuey teow \u7092\u7CBF\u6761 RM12\nSatay \xD720 \u6C99\u7239 \xD720 RM30\nYee sang \u635E\u751F RM78\nKopi \xD74 \u5496\u5561 \xD74 RM14",
            unit: "RM",
            answer: 134
          },
          {
            q: "Santa's bill: total?\n\u5723\u8BDE\u8001\u4EBA\u7684\u8D26\u5355\uFF0C\u603B\u5171\u591A\u5C11\uFF1F\nDurian \u69B4\u83B2 RM55\nTurkey \u706B\u9E21 RM188\nKopi \xD74 \u5496\u5561 \xD74 RM14\nSatay sauce refill \u52A0\u6C99\u7239\u9171 RM3",
            unit: "RM",
            answer: 260
          },
          {
            q: "Santa's bill: total?\n\u5723\u8BDE\u8001\u4EBA\u7684\u8D26\u5355\uFF0C\u603B\u5171\u591A\u5C11\uFF1F\nYee sang \u635E\u751F RM78\nKopi \xD74 \u5496\u5561 \xD74 RM14\nTurkey \u706B\u9E21 RM188\nSatay sauce refill \u52A0\u6C99\u7239\u9171 RM3",
            unit: "RM",
            answer: 283
          },
          {
            q: "Santa's bill: total?\n\u5723\u8BDE\u8001\u4EBA\u7684\u8D26\u5355\uFF0C\u603B\u5171\u591A\u5C11\uFF1F\nRojak \u7F57\u60F9 RM9\nChar kuey teow \u7092\u7CBF\u6761 RM12\nSatay sauce refill \u52A0\u6C99\u7239\u9171 RM3\nKopi \xD74 \u5496\u5561 \xD74 RM14",
            unit: "RM",
            answer: 38
          },
          {
            q: "Santa's bill: total?\n\u5723\u8BDE\u8001\u4EBA\u7684\u8D26\u5355\uFF0C\u603B\u5171\u591A\u5C11\uFF1F\nKopi \xD74 \u5496\u5561 \xD74 RM14\nSatay \xD720 \u6C99\u7239 \xD720 RM30\nLog cake \u6811\u6850\u86CB\u7CD5 RM88\nRojak \u7F57\u60F9 RM9",
            unit: "RM",
            answer: 141
          }
        ],
        minutes: 3,
        ready: true
      },
      {
        id: "google-translate-santa",
        cat: "words",
        name: "Santa Used a Translator",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u7528\u7FFB\u8BD1\u673A",
        type: "guess",
        icon: "\u{1F916}",
        tagline: "People mountain people sea",
        taglineZh: "\u4EBA\u5C71\u4EBA\u6D77",
        rules: [
          "Santa translated Chinese word by word",
          "Type what he really meant",
          "Chinese or English is fine"
        ],
        rulesZh: [
          "\u5723\u8BDE\u8001\u4EBA\u628A\u4E2D\u6587\u9010\u5B57\u7FFB\u8BD1",
          "\u6253\u51FA\u4ED6\u771F\u6B63\u7684\u610F\u601D",
          "\u4E2D\u6587\u82F1\u6587\u90FD\u53EF\u4EE5"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "funny",
          "calm",
          "seated",
          "chinese"
        ],
        options: {
          rounds: 6,
          seconds: 25
        },
        content: [
          {
            prompt: "People mountain, people sea",
            hints: [
              "A lot of people\n\u5F88\u591A\u4EBA"
            ],
            answers: [
              "\u4EBA\u5C71\u4EBA\u6D77",
              "very crowded",
              "crowded"
            ]
          },
          {
            prompt: "Horse horse tiger tiger",
            hints: [
              "Not great, not bad\n\u4E0D\u597D\u4E0D\u574F"
            ],
            answers: [
              "\u9A6C\u9A6C\u864E\u864E",
              "so so",
              "careless"
            ]
          },
          {
            prompt: "Small heart!",
            hints: [
              "Watch out\n\u6CE8\u610F"
            ],
            answers: [
              "\u5C0F\u5FC3",
              "careful",
              "be careful"
            ]
          },
          {
            prompt: "Eat vinegar",
            hints: [
              "About love\n\u548C\u7231\u60C5\u6709\u5173"
            ],
            answers: [
              "\u5403\u918B",
              "jealous"
            ]
          },
          {
            prompt: "Electric brain",
            hints: [
              "You work on it\n\u5DE5\u4F5C\u7528\u7684"
            ],
            answers: [
              "\u7535\u8111",
              "computer"
            ]
          },
          {
            prompt: "Hand machine",
            hints: [
              "You are holding it\n\u4F60\u6B63\u62FF\u7740"
            ],
            answers: [
              "\u624B\u673A",
              "phone",
              "handphone"
            ]
          },
          {
            prompt: "Fire chicken",
            hints: [
              "Christmas dinner\n\u5723\u8BDE\u5927\u9910"
            ],
            answers: [
              "\u706B\u9E21",
              "turkey"
            ]
          },
          {
            prompt: "Long neck deer",
            hints: [
              "Zoo\n\u52A8\u7269\u56ED"
            ],
            answers: [
              "\u957F\u9888\u9E7F",
              "giraffe"
            ]
          },
          {
            prompt: "Add oil!",
            hints: [
              "Cheering\n\u6253\u6C14"
            ],
            answers: [
              "\u52A0\u6CB9",
              "jia you",
              "good luck"
            ]
          },
          {
            prompt: "Wash hand room",
            hints: [
              "You may need it soon\n\u4F60\u53EF\u80FD\u7B49\u4E0B\u8981\u53BB"
            ],
            answers: [
              "\u6D17\u624B\u95F4",
              "toilet",
              "washroom"
            ]
          },
          {
            prompt: "Cat head eagle",
            hints: [
              "Awake at night\n\u665A\u4E0A\u4E0D\u7761\u89C9"
            ],
            answers: [
              "\u732B\u5934\u9E70",
              "owl"
            ]
          },
          {
            prompt: "River horse",
            hints: [
              "Very big mouth\n\u5634\u5DF4\u5F88\u5927"
            ],
            answers: [
              "\u6CB3\u9A6C",
              "hippo",
              "hippopotamus"
            ]
          },
          {
            prompt: "Dragon shrimp",
            hints: [
              "Expensive dinner\n\u5F88\u8D35\u7684\u4E00\u9910"
            ],
            answers: [
              "\u9F99\u867E",
              "lobster"
            ]
          },
          {
            prompt: "Bear cat",
            hints: [
              "Black and white\n\u9ED1\u767D\u7684"
            ],
            answers: [
              "\u718A\u732B",
              "panda"
            ]
          },
          {
            prompt: "Electric shadow",
            hints: [
              "Popcorn\n\u7206\u7C73\u82B1"
            ],
            answers: [
              "\u7535\u5F71",
              "movie",
              "film"
            ]
          },
          {
            prompt: "Ice box",
            hints: [
              "In the kitchen\n\u5728\u53A8\u623F"
            ],
            answers: [
              "\u51B0\u7BB1",
              "fridge",
              "refrigerator"
            ]
          },
          {
            prompt: "Holy birth old person",
            hints: [
              "Ho ho ho\n\u5475\u5475\u5475"
            ],
            answers: [
              "\u5723\u8BDE\u8001\u4EBA",
              "santa",
              "santa claus"
            ]
          },
          {
            prompt: "Red envelope bag",
            hints: [
              "Lucky money\n\u91CC\u9762\u6709\u94B1"
            ],
            answers: [
              "\u7EA2\u5305",
              "ang pow",
              "angpow",
              "ang pau"
            ]
          }
        ],
        minutes: 4,
        ready: true
      },
      {
        id: "emoji-movies",
        cat: "words",
        name: "Santa's Emoji Cinema",
        nameZh: "\u5723\u8BDE\u8868\u60C5\u7535\u5F71\u9662",
        type: "guess",
        icon: "\u{1F37F}",
        tagline: "No subtitles, only emoji",
        taglineZh: "\u6CA1\u6709\u5B57\u5E55\uFF0C\u53EA\u6709\u8868\u60C5",
        rules: [
          "Emoji on the TV hide a film",
          "Type the film name",
          "English or Chinese both count"
        ],
        rulesZh: [
          "\u8868\u60C5\u85CF\u7740\u4E00\u90E8\u7535\u5F71",
          "\u6253\u51FA\u7535\u5F71\u540D",
          "\u82F1\u6587\u4E2D\u6587\u90FD\u7B97"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "calm",
          "seated",
          "shows"
        ],
        options: {
          rounds: 5,
          seconds: 30
        },
        content: [
          {
            prompt: "\u{1F981}\u{1F451}",
            hints: [
              "Animals, Africa\n\u52A8\u7269\uFF0C\u975E\u6D32"
            ],
            answers: [
              "Lion King",
              "The Lion King",
              "\u72EE\u5B50\u738B"
            ]
          },
          {
            prompt: "\u2744\uFE0F\u{1F46D}\u26C4",
            hints: [
              "Let it go"
            ],
            answers: [
              "Frozen",
              "\u51B0\u96EA\u5947\u7F18"
            ]
          },
          {
            prompt: "\u{1F6A2}\u{1F9CA}\u{1F494}",
            hints: [
              "A very big ship\n\u5F88\u5927\u7684\u8239"
            ],
            answers: [
              "Titanic",
              "\u6CF0\u5766\u5C3C\u514B\u53F7",
              "\u94C1\u8FBE\u5C3C\u53F7"
            ]
          },
          {
            prompt: "\u{1F577}\uFE0F\u{1F468}",
            hints: [
              "He climbs walls\n\u4ED6\u4F1A\u722C\u5899"
            ],
            answers: [
              "Spider-Man",
              "Spiderman",
              "\u8718\u86DB\u4FA0",
              "\u8718\u86DB\u4EBA"
            ]
          },
          {
            prompt: "\u{1F43C}\u{1F94B}",
            hints: [
              "He loves noodles\n\u4ED6\u7231\u5403\u9762"
            ],
            answers: [
              "Kung Fu Panda",
              "\u529F\u592B\u718A\u732B"
            ]
          },
          {
            prompt: "\u{1F420}\u{1F50D}",
            hints: [
              "A lost child\n\u627E\u5B69\u5B50"
            ],
            answers: [
              "Finding Nemo",
              "\u6D77\u5E95\u603B\u52A8\u5458"
            ]
          },
          {
            prompt: "\u{1F996}\u{1F3DE}\uFE0F",
            hints: [
              "Run!\n\u5FEB\u8DD1\uFF01"
            ],
            answers: [
              "Jurassic Park",
              "Jurassic World",
              "\u4F8F\u7F57\u7EAA\u516C\u56ED",
              "\u4F8F\u7F57\u7EAA\u4E16\u754C"
            ]
          },
          {
            prompt: "\u{1F987}\u{1F468}",
            hints: [
              "Works at night\n\u665A\u4E0A\u5DE5\u4F5C"
            ],
            answers: [
              "Batman",
              "\u8759\u8760\u4FA0"
            ]
          },
          {
            prompt: "\u{1F453}\u26A1\u{1F9D9}",
            hints: [
              "Magic school\n\u9B54\u6CD5\u5B66\u6821"
            ],
            answers: [
              "Harry Potter",
              "\u54C8\u5229\u6CE2\u7279"
            ]
          },
          {
            prompt: "\u{1F920}\u{1F680}\u{1F9F8}",
            hints: [
              "Toys that talk\n\u73A9\u5177\u4F1A\u8BF4\u8BDD"
            ],
            answers: [
              "Toy Story",
              "\u73A9\u5177\u603B\u52A8\u5458",
              "\u53CD\u6597\u5947\u5175"
            ]
          },
          {
            prompt: "\u26BD\u{1F94B}",
            hints: [
              "Stephen Chow\n\u5468\u661F\u9A70"
            ],
            answers: [
              "Shaolin Soccer",
              "\u5C11\u6797\u8DB3\u7403"
            ]
          },
          {
            prompt: "\u{1F911}\u{1F92A}\u{1F48D}",
            hints: [
              "A Singapore wedding\n\u65B0\u52A0\u5761\u5A5A\u793C"
            ],
            answers: [
              "Crazy Rich Asians",
              "\u6458\u91D1\u5947\u7F18"
            ]
          }
        ],
        minutes: 4,
        ready: true
      },
      {
        id: "santa-describes",
        cat: "words",
        name: "Santa Describes Your House",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u731C\u5BB6\u5F53",
        type: "guess",
        icon: "\u{1F3E0}",
        tagline: "We do not have this at the North Pole",
        taglineZh: "\u5317\u6781\u6CA1\u6709\u8FD9\u4E2A",
        rules: [
          "Santa describes a thing at home",
          "Type what it is",
          "Hints appear slowly"
        ],
        rulesZh: [
          "\u5723\u8BDE\u8001\u4EBA\u63CF\u8FF0\u5BB6\u91CC\u7684\u4E1C\u897F",
          "\u6253\u51FA\u662F\u4EC0\u4E48",
          "\u63D0\u793A\u4F1A\u6162\u6162\u51FA\u73B0"
        ],
        minPlayers: 1,
        tags: [
          "easy",
          "funny",
          "calm",
          "seated",
          "family"
        ],
        options: {
          rounds: 5,
          seconds: 30
        },
        content: [
          {
            prompt: "A big metal flower on the ceiling, it spins\n\u5929\u82B1\u677F\u4E0A\u4F1A\u8F6C\u7684\u94C1\u82B1",
            hints: [
              "It has speed 1 to 5\n\u6709\u4E00\u5230\u4E94\u53F7"
            ],
            answers: [
              "fan",
              "ceiling fan",
              "\u98CE\u6247",
              "\u540A\u6247"
            ]
          },
          {
            prompt: "A pot that sings when dinner is ready\n\u996D\u597D\u4E86\u4F1A\u53EB\u7684\u9505",
            hints: [
              "Every home has one\n\u5BB6\u5BB6\u90FD\u6709"
            ],
            answers: [
              "rice cooker",
              "\u7535\u996D\u9505",
              "\u996D\u9505"
            ]
          },
          {
            prompt: "Two thin sticks that catch food\n\u4E24\u652F\u6293\u98DF\u7269\u7684\u7EC6\u68CD",
            hints: [
              "Do not stick them upright\n\u4E0D\u80FD\u63D2\u7740"
            ],
            answers: [
              "chopsticks",
              "\u7B77\u5B50"
            ]
          },
          {
            prompt: "The most fought-over thing in the living room\n\u5BA2\u5385\u91CC\u5927\u5BB6\u62A2\u7684\u4E1C\u897F",
            hints: [
              "It is under the sofa\n\u5728\u6C99\u53D1\u4E0B\u9762"
            ],
            answers: [
              "remote control",
              "remote",
              "\u9065\u63A7\u5668"
            ]
          },
          {
            prompt: "Rubber shoes that also fly at children\n\u4F1A\u98DE\u5411\u5C0F\u5B69\u7684\u80F6\u978B",
            hints: [
              "Mum has good aim\n\u5988\u5988\u5F88\u51C6"
            ],
            answers: [
              "slippers",
              "slipper",
              "\u62D6\u978B"
            ]
          },
          {
            prompt: "A small room that goes up and down\n\u4F1A\u4E0A\u4E0B\u7684\u5C0F\u623F\u95F4",
            hints: [
              "Do not look at strangers\n\u522B\u770B\u964C\u751F\u4EBA"
            ],
            answers: [
              "lift",
              "elevator",
              "\u7535\u68AF"
            ]
          },
          {
            prompt: "A box that keeps old boxes of leftovers\n\u88C5\u6EE1\u5269\u83DC\u7684\u7BB1\u5B50",
            hints: [
              "It is cold\n\u5F88\u51B7"
            ],
            answers: [
              "fridge",
              "refrigerator",
              "\u51B0\u7BB1"
            ]
          },
          {
            prompt: "A biscuit tin with no biscuits, only needles\n\u6CA1\u6709\u997C\u5E72\u53EA\u6709\u9488\u7EBF\u7684\u997C\u5E72\u7F50",
            hints: [
              "The biggest lie of childhood\n\u7AE5\u5E74\u6700\u5927\u7684\u8C0E\u8A00"
            ],
            answers: [
              "sewing kit",
              "sewing box",
              "\u9488\u7EBF\u76D2",
              "\u9488\u7EBF"
            ]
          },
          {
            prompt: "A tiny green bottle that cures everything\n\u4EC0\u4E48\u90FD\u80FD\u6CBB\u7684\u7EFF\u8272\u5C0F\u74F6",
            hints: [
              "Grandma's perfume\n\u963F\u5B37\u7684\u9999\u6C34"
            ],
            answers: [
              "medicated oil",
              "axe oil",
              "axe brand oil",
              "\u98CE\u6CB9",
              "\u836F\u6CB9"
            ]
          },
          {
            prompt: "It eats your card and gives you money\n\u5403\u4F60\u7684\u5361\uFF0C\u5410\u51FA\u94B1",
            hints: [
              "It may eat your card\n\u53EF\u80FD\u5403\u6389\u4F60\u7684\u5361"
            ],
            answers: [
              "atm",
              "\u63D0\u6B3E\u673A",
              "\u81EA\u52A8\u63D0\u6B3E\u673A"
            ]
          }
        ],
        minutes: 4,
        ready: true
      },
      {
        id: "pinyin-panic",
        cat: "words",
        name: "Pinyin Panic",
        nameZh: "\u62FC\u97F3\u5927\u4E71\u6597",
        type: "guess",
        icon: "\u{1F524}",
        tagline: "Santa forgot the tones",
        taglineZh: "\u5723\u8BDE\u8001\u4EBA\u5FD8\u4E86\u58F0\u8C03",
        rules: [
          "Pinyin with no tones appears",
          "Type the Chinese words",
          "First correct answer scores most"
        ],
        rulesZh: [
          "\u51FA\u73B0\u6CA1\u6709\u58F0\u8C03\u7684\u62FC\u97F3",
          "\u6253\u51FA\u4E2D\u6587\u5B57",
          "\u8D8A\u5FEB\u7B54\u5BF9\u5206\u6570\u8D8A\u9AD8"
        ],
        minPlayers: 1,
        tags: [
          "competitive",
          "seated",
          "chinese"
        ],
        options: {
          rounds: 6,
          seconds: 25
        },
        content: [
          {
            prompt: "sheng dan lao ren",
            hints: [
              "Ho ho ho"
            ],
            answers: [
              "\u5723\u8BDE\u8001\u4EBA"
            ]
          },
          {
            prompt: "gong xi fa cai",
            hints: [
              "Red packets\n\u7EA2\u5305"
            ],
            answers: [
              "\u606D\u559C\u53D1\u8D22"
            ]
          },
          {
            prompt: "xue ren",
            hints: [
              "He melts\n\u4F1A\u878D\u5316"
            ],
            answers: [
              "\u96EA\u4EBA"
            ]
          },
          {
            prompt: "hong bi zi",
            hints: [
              "Rudolph\n\u9C81\u9053\u592B"
            ],
            answers: [
              "\u7EA2\u9F3B\u5B50"
            ]
          },
          {
            prompt: "da pai dang",
            hints: [
              "Supper\n\u5BB5\u591C"
            ],
            answers: [
              "\u5927\u6392\u6863"
            ]
          },
          {
            prompt: "ping an ye",
            hints: [
              "24 December\n12 \u6708 24 \u65E5"
            ],
            answers: [
              "\u5E73\u5B89\u591C"
            ]
          },
          {
            prompt: "sheng dan shu",
            hints: [
              "Lights on it\n\u4E0A\u9762\u6709\u706F"
            ],
            answers: [
              "\u5723\u8BDE\u6811"
            ]
          },
          {
            prompt: "da jia le",
            hints: [
              "Everyone is happy\n\u6BCF\u4E2A\u4EBA\u90FD\u5F00\u5FC3"
            ],
            answers: [
              "\u5927\u5BB6\u4E50"
            ]
          },
          {
            prompt: "huo guo",
            hints: [
              "Boiling\n\u6EDA\u6EDA\u7684"
            ],
            answers: [
              "\u706B\u9505"
            ]
          },
          {
            prompt: "tuan yuan fan",
            hints: [
              "Whole family eats\n\u5168\u5BB6\u4E00\u8D77\u5403"
            ],
            answers: [
              "\u56E2\u5706\u996D"
            ]
          },
          {
            prompt: "bao li wu",
            hints: [
              "Paper and tape\n\u7EB8\u548C\u80F6\u5E26"
            ],
            answers: [
              "\u5305\u793C\u7269"
            ]
          },
          {
            prompt: "xia xue le",
            hints: [
              "Not in Malaysia\n\u5927\u9A6C\u6CA1\u6709"
            ],
            answers: [
              "\u4E0B\u96EA\u4E86"
            ]
          },
          {
            prompt: "chi bao le",
            hints: [
              "After dinner\n\u665A\u9910\u540E"
            ],
            answers: [
              "\u5403\u9971\u4E86"
            ]
          },
          {
            prompt: "kuai dian hui jia",
            hints: [
              "Mum's message\n\u5988\u5988\u7684\u8BAF\u606F"
            ],
            answers: [
              "\u5FEB\u70B9\u56DE\u5BB6"
            ]
          }
        ],
        minutes: 4,
        ready: true
      },
      {
        id: "draw-idioms",
        cat: "draw",
        name: "Santa Draws an Idiom",
        nameZh: "\u753B\u6210\u8BED",
        type: "draw",
        icon: "\u{1F5BC}\uFE0F",
        tagline: "How do you draw 'careless'?",
        taglineZh: "\u9A6C\u9A6C\u864E\u864E\u8981\u600E\u4E48\u753B\uFF1F",
        rules: [
          "One person draws a Chinese idiom",
          "Everyone types the guess",
          "No words or numbers in the drawing"
        ],
        rulesZh: [
          "\u4E00\u4E2A\u4EBA\u753B\u6210\u8BED",
          "\u5927\u5BB6\u6253\u51FA\u7B54\u6848",
          "\u4E0D\u80FD\u5199\u5B57\u6216\u6570\u5B57"
        ],
        minPlayers: 3,
        tags: [
          "funny",
          "seated",
          "chinese"
        ],
        options: {
          rounds: 4,
          seconds: 75
        },
        content: [
          "\u753B\u86C7\u6DFB\u8DB3",
          "\u5BF9\u725B\u5F39\u7434",
          "\u5B88\u682A\u5F85\u5154",
          "\u4E95\u5E95\u4E4B\u86D9",
          "\u4EBA\u5C71\u4EBA\u6D77",
          "\u4E00\u77F3\u4E8C\u9E1F",
          "\u4EA1\u7F8A\u8865\u7262",
          "\u9E21\u98DE\u72D7\u8DF3",
          "\u864E\u5934\u86C7\u5C3E",
          "\u9A6C\u5230\u6210\u529F",
          "\u4E94\u989C\u516D\u8272",
          "\u72D0\u5047\u864E\u5A01"
        ],
        minutes: 6,
        ready: true
      },
      {
        id: "draw-animal-jobs",
        cat: "draw",
        name: "Reindeer Get Real Jobs",
        nameZh: "\u52A8\u7269\u4E0A\u73ED\u8BB0",
        type: "draw",
        icon: "\u{1F428}",
        tagline: "Rudolph is a part-time barista now",
        taglineZh: "\u9C81\u9053\u592B\u53BB\u505A\u5496\u5561\u5E08\u4E86",
        rules: [
          "Draw an animal doing a job",
          "Everyone guesses both parts",
          "Faster guesses score more"
        ],
        rulesZh: [
          "\u753B\u4E00\u53EA\u52A8\u7269\u5728\u4E0A\u73ED",
          "\u5927\u5BB6\u731C\u662F\u4EC0\u4E48\u52A8\u7269\u505A\u4EC0\u4E48",
          "\u8D8A\u5FEB\u731C\u5230\u5206\u8D8A\u9AD8"
        ],
        minPlayers: 3,
        tags: [
          "crazy",
          "funny",
          "seated",
          "animals"
        ],
        options: {
          rounds: 4,
          seconds: 75
        },
        content: [
          "Reindeer doctor\n\u9A6F\u9E7F\u533B\u751F",
          "Cat driver\n\u732B\u53F8\u673A",
          "Fish chef\n\u9C7C\u53A8\u5E08",
          "Chicken policeman\n\u9E21\u8B66\u5BDF",
          "Snake hairdresser\n\u86C7\u7406\u53D1\u5E08",
          "Elephant dancer\n\u5927\u8C61\u821E\u8005",
          "Monkey teacher\n\u7334\u5B50\u8001\u5E08",
          "Rabbit boxer\n\u5154\u5B50\u62F3\u624B",
          "Penguin waiter\n\u4F01\u9E45\u670D\u52A1\u5458",
          "Cow singer\n\u725B\u6B4C\u624B"
        ],
        minutes: 6,
        ready: true
      },
      {
        id: "draw-food",
        cat: "draw",
        name: "Draw Santa's Supper",
        nameZh: "\u753B\u5723\u8BDE\u5BB5\u591C",
        type: "draw",
        icon: "\u{1F372}",
        tagline: "It all looks like a circle",
        taglineZh: "\u753B\u51FA\u6765\u5168\u90E8\u50CF\u5706\u5708",
        rules: [
          "One person draws a dish",
          "Type what you would order",
          "The hungrier, the faster"
        ],
        rulesZh: [
          "\u4E00\u4E2A\u4EBA\u753B\u4E00\u9053\u83DC",
          "\u6253\u51FA\u4F60\u731C\u7684\u83DC",
          "\u8D8A\u997F\u8D8A\u5FEB"
        ],
        minPlayers: 3,
        tags: [
          "easy",
          "calm",
          "seated",
          "food",
          "local"
        ],
        options: {
          rounds: 4,
          seconds: 60
        },
        content: [
          "Nasi lemak\n\u6930\u6D46\u996D",
          "Bubble tea\n\u73CD\u73E0\u5976\u8336",
          "Satay\n\u6C99\u7239",
          "Durian\n\u69B4\u83B2",
          "Ice kacang\n\u7EA2\u8C46\u51B0",
          "Roti canai\n\u5370\u5EA6\u714E\u997C",
          "Steamboat\n\u706B\u9505",
          "Dim sum\n\u70B9\u5FC3",
          "Log cake\n\u6811\u6850\u86CB\u7CD5",
          "Roast duck\n\u70E7\u9E2D",
          "Tang yuan\n\u6C64\u5706",
          "Curry puff\n\u5496\u55B1\u89D2"
        ],
        minutes: 5,
        ready: true
      },
      {
        id: "draw-feelings",
        cat: "draw",
        name: "Draw That Feeling",
        nameZh: "\u753B\u90A3\u79CD\u611F\u89C9",
        type: "draw",
        icon: "\u{1F635}",
        tagline: "The pain of a parking ticket",
        taglineZh: "\u6536\u5230\u7F5A\u5355\u7684\u75DB",
        rules: [
          "Draw the moment on your phone",
          "Everyone types what it is",
          "Stick people are welcome"
        ],
        rulesZh: [
          "\u5728\u624B\u673A\u753B\u51FA\u90A3\u4E2A\u65F6\u523B",
          "\u5927\u5BB6\u6253\u51FA\u662F\u4EC0\u4E48",
          "\u706B\u67F4\u4EBA\u4E5F\u53EF\u4EE5"
        ],
        minPlayers: 3,
        tags: [
          "crazy",
          "funny",
          "seated"
        ],
        options: {
          rounds: 4,
          seconds: 75
        },
        content: [
          "Traffic jam\n\u585E\u8F66",
          "Toothache\n\u7259\u75DB",
          "Winning the lottery\n\u4E2D\u5F69\u7968",
          "Forgot the keys\n\u5FD8\u8BB0\u5E26\u94A5\u5319",
          "Stomach ache\n\u809A\u5B50\u75DB",
          "Rain on laundry\n\u8863\u670D\u6DCB\u96E8",
          "Phone no battery\n\u624B\u673A\u6CA1\u7535",
          "Stuck in the lift\n\u56F0\u5728\u7535\u68AF",
          "Late for work\n\u4E0A\u73ED\u8FDF\u5230",
          "Too full\n\u5403\u592A\u9971",
          "Falling asleep in class\n\u4E0A\u8BFE\u7761\u89C9",
          "Haircut disaster\n\u5934\u53D1\u526A\u574F"
        ],
        minutes: 6,
        ready: true
      },
      {
        id: "useless-gifts",
        cat: "laugh",
        name: "Sell This Useless Gift",
        nameZh: "\u63A8\u9500\u6CA1\u7528\u7684\u793C\u7269",
        type: "caption",
        icon: "\u{1F6CD}\uFE0F",
        tagline: "Live selling, 11 PM, very loud",
        taglineZh: "\u665A\u4E0A\u5341\u4E00\u70B9\u76F4\u64AD\u5356\u8D27",
        rules: [
          "The TV shows a useless present",
          "Write the funniest answer you can",
          "Everyone votes for a favourite"
        ],
        rulesZh: [
          "\u7535\u89C6\u51FA\u73B0\u6CA1\u7528\u7684\u793C\u7269",
          "\u5199\u51FA\u6700\u597D\u7B11\u7684\u7B54\u6848",
          "\u5927\u5BB6\u6295\u7968\u9009\u6700\u559C\u6B22\u7684"
        ],
        minPlayers: 3,
        tags: [
          "crazy",
          "funny",
          "seated",
          "gifts"
        ],
        options: {
          rounds: 2,
          seconds: 50
        },
        content: [
          {
            prompt: "Sell it: one sock\n\u63A8\u9500\uFF1A\u4E00\u53EA\u889C\u5B50"
          },
          {
            prompt: "Sell it: a used calendar\n\u63A8\u9500\uFF1A\u7528\u8FC7\u7684\u65E5\u5386"
          },
          {
            prompt: "Sell it: a fan with no blades\n\u63A8\u9500\uFF1A\u6CA1\u6709\u6247\u53F6\u7684\u98CE\u6247"
          },
          {
            prompt: "Sell it: an umbrella with a hole\n\u63A8\u9500\uFF1A\u6709\u6D1E\u7684\u96E8\u4F1E"
          },
          {
            prompt: "Sell it: a chair with three legs\n\u63A8\u9500\uFF1A\u4E09\u53EA\u811A\u7684\u6905\u5B50"
          },
          {
            prompt: "Sell it: half a jigsaw puzzle\n\u63A8\u9500\uFF1A\u534A\u76D2\u62FC\u56FE"
          }
        ],
        minutes: 4,
        ready: true
      },
      {
        id: "fortune-sticks",
        cat: "laugh",
        name: "Santa's Fortune Sticks",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u7684\u7B7E\u6587",
        type: "caption",
        icon: "\u{1F960}",
        tagline: "Number 48: bad hair, good food",
        taglineZh: "\u7B2C\u56DB\u5341\u516B\u7B7E\uFF1A\u53D1\u578B\u51F6\uFF0C\u98DF\u8FD0\u5409",
        rules: [
          "You are the fortune teller",
          "Write the funniest answer you can",
          "Everyone votes for a favourite"
        ],
        rulesZh: [
          "\u4F60\u662F\u7B97\u547D\u5E08",
          "\u5199\u51FA\u6700\u597D\u7B11\u7684\u7B54\u6848",
          "\u5927\u5BB6\u6295\u7968\u9009\u6700\u559C\u6B22\u7684"
        ],
        minPlayers: 3,
        tags: [
          "funny",
          "seated",
          "food",
          "local"
        ],
        options: {
          rounds: 2,
          seconds: 50
        },
        content: [
          {
            prompt: "Fortune for someone's love life\n\u5199\u4E00\u652F\u7231\u60C5\u7B7E"
          },
          {
            prompt: "Fortune for next year's money\n\u5199\u4E00\u652F\u660E\u5E74\u8D22\u8FD0\u7B7E"
          },
          {
            prompt: "Fortune for the host tonight\n\u7ED9\u4ECA\u665A\u4E3B\u4EBA\u5199\u4E00\u652F\u7B7E"
          },
          {
            prompt: "Fortune for the person on your left\n\u7ED9\u4F60\u5DE6\u8FB9\u7684\u4EBA\u5199\u4E00\u652F\u7B7E"
          },
          {
            prompt: "Fortune for exam or work\n\u5199\u4E00\u652F\u8003\u8BD5\u6216\u5DE5\u4F5C\u7B7E"
          },
          {
            prompt: "Fortune for the family cat\n\u7ED9\u5BB6\u91CC\u7684\u732B\u5199\u4E00\u652F\u7B7E"
          }
        ],
        minutes: 4,
        ready: true
      },
      {
        id: "rename-the-chat",
        cat: "laugh",
        name: "Name That Group Chat",
        nameZh: "\u5E2E\u7FA4\u7EC4\u53D6\u540D",
        type: "caption",
        icon: "\u{1F4AC}",
        tagline: "'Family 3 (new) (real one)'",
        taglineZh: "\u5BB6\u5EAD\u7FA43(\u65B0)(\u771F\u7684)",
        rules: [
          "The TV describes a chat group",
          "Write the funniest answer you can",
          "Everyone votes for a favourite"
        ],
        rulesZh: [
          "\u7535\u89C6\u63CF\u8FF0\u4E00\u4E2A\u804A\u5929\u7FA4",
          "\u5199\u51FA\u6700\u597D\u7B11\u7684\u7B54\u6848",
          "\u5927\u5BB6\u6295\u7968\u9009\u6700\u559C\u6B22\u7684"
        ],
        minPlayers: 3,
        tags: [
          "funny",
          "seated",
          "family"
        ],
        options: {
          rounds: 2,
          seconds: 50
        },
        content: [
          {
            prompt: "Group for planning this party\n\u7B56\u5212\u8FD9\u573A\u6D3E\u5BF9\u7684\u7FA4"
          },
          {
            prompt: "Group without Mum in it\n\u6CA1\u6709\u5988\u5988\u7684\u7FA4"
          },
          {
            prompt: "Santa and his reindeer\n\u5723\u8BDE\u8001\u4EBA\u548C\u9A6F\u9E7F\u7684\u7FA4"
          },
          {
            prompt: "Cousins who owe each other money\n\u4E92\u76F8\u6B20\u94B1\u7684\u8868\u4EB2\u7FA4"
          },
          {
            prompt: "Neighbours fighting about parking\n\u4E3A\u8F66\u4F4D\u5435\u67B6\u7684\u90BB\u5C45\u7FA4"
          },
          {
            prompt: "People on a diet until tomorrow\n\u660E\u5929\u624D\u51CF\u80A5\u7684\u7FA4"
          }
        ],
        minutes: 4,
        ready: true
      },
      {
        id: "rudolph-thinks",
        cat: "laugh",
        name: "What Is Rudolph Thinking?",
        nameZh: "\u9C81\u9053\u592B\u5728\u60F3\u4EC0\u4E48",
        type: "caption",
        icon: "\u{1F98C}",
        tagline: "Employee of the month, again",
        taglineZh: "\u53C8\u662F\u672C\u6708\u6700\u4F73\u5458\u5DE5",
        rules: [
          "The TV describes an awkward moment",
          "Write the funniest answer you can",
          "Everyone votes for a favourite"
        ],
        rulesZh: [
          "\u7535\u89C6\u63CF\u8FF0\u5C34\u5C2C\u7684\u4E00\u523B",
          "\u5199\u51FA\u6700\u597D\u7B11\u7684\u7B54\u6848",
          "\u5927\u5BB6\u6295\u7968\u9009\u6700\u559C\u6B22\u7684"
        ],
        minPlayers: 3,
        tags: [
          "crazy",
          "funny",
          "seated",
          "animals"
        ],
        options: {
          rounds: 2,
          seconds: 50
        },
        content: [
          {
            prompt: "Rudolph sees venison on the menu\n\u9C81\u9053\u592B\u770B\u5230\u83DC\u5355\u6709\u9E7F\u8089"
          },
          {
            prompt: "Rudolph is stuck on the highway\n\u9C81\u9053\u592B\u585E\u5728\u5927\u9053\u4E0A"
          },
          {
            prompt: "Rudolph meets a lion dance\n\u9C81\u9053\u592B\u9047\u5230\u821E\u72EE"
          },
          {
            prompt: "Santa gained 10 kg this year\n\u5723\u8BDE\u8001\u4EBA\u4ECA\u5E74\u80D6\u4E86\u5341\u516C\u65A4"
          },
          {
            prompt: "Rudolph visits a pasar malam\n\u9C81\u9053\u592B\u901B\u591C\u5E02"
          },
          {
            prompt: "Rudolph's nose needs a new battery\n\u9C81\u9053\u592B\u7684\u9F3B\u5B50\u8981\u6362\u7535\u6C60"
          }
        ],
        minutes: 4,
        ready: true
      },
      {
        id: "love-letter-durian",
        cat: "laugh",
        name: "Love Letter to a Durian",
        nameZh: "\u5199\u60C5\u4E66\u7ED9\u69B4\u83B2",
        type: "caption",
        icon: "\u{1F48C}",
        tagline: "My dear, you smell strong today",
        taglineZh: "\u4EB2\u7231\u7684\uFF0C\u4F60\u4ECA\u5929\u5473\u9053\u5F88\u91CD",
        rules: [
          "The TV gives you a lover, sort of",
          "Write the funniest answer you can",
          "Everyone votes for a favourite"
        ],
        rulesZh: [
          "\u7535\u89C6\u7ED9\u4F60\u4E00\u4E2A\u5BF9\u8C61",
          "\u5199\u51FA\u6700\u597D\u7B11\u7684\u7B54\u6848",
          "\u5927\u5BB6\u6295\u7968\u9009\u6700\u559C\u6B22\u7684"
        ],
        minPlayers: 3,
        tags: [
          "crazy",
          "funny",
          "seated",
          "food",
          "local"
        ],
        options: {
          rounds: 2,
          seconds: 50
        },
        content: [
          {
            prompt: "One line of love to a durian\n\u5199\u4E00\u53E5\u60C5\u8BDD\u7ED9\u69B4\u83B2"
          },
          {
            prompt: "One line of love to your bed\n\u5199\u4E00\u53E5\u60C5\u8BDD\u7ED9\u4F60\u7684\u5E8A"
          },
          {
            prompt: "One line of love to the air-con\n\u5199\u4E00\u53E5\u60C5\u8BDD\u7ED9\u51B7\u6C14"
          },
          {
            prompt: "Break up with instant noodles\n\u8DDF\u5FEB\u719F\u9762\u5206\u624B"
          },
          {
            prompt: "Break up with your alarm clock\n\u8DDF\u95F9\u949F\u5206\u624B"
          },
          {
            prompt: "Propose to a plate of char siu\n\u5411\u4E00\u76D8\u53C9\u70E7\u6C42\u5A5A"
          }
        ],
        minutes: 4,
        ready: true
      },
      {
        id: "santa-interview",
        cat: "laugh",
        name: "Santa's Job Interview",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u9762\u8BD5",
        type: "caption",
        icon: "\u{1F4BC}",
        tagline: "One day a year, what about the other 364?",
        taglineZh: "\u4E00\u5E74\u4E0A\u73ED\u4E00\u5929\uFF0C\u5176\u4ED6\u4E09\u767E\u516D\u5341\u56DB\u5929\u5462\uFF1F",
        rules: [
          "You are Santa, applying for a job",
          "Write the funniest answer you can",
          "Everyone votes for a favourite"
        ],
        rulesZh: [
          "\u4F60\u662F\u5723\u8BDE\u8001\u4EBA\uFF0C\u6765\u9762\u8BD5",
          "\u5199\u51FA\u6700\u597D\u7B11\u7684\u7B54\u6848",
          "\u5927\u5BB6\u6295\u7968\u9009\u6700\u559C\u6B22\u7684"
        ],
        minPlayers: 3,
        tags: [
          "funny",
          "seated"
        ],
        options: {
          rounds: 2,
          seconds: 50
        },
        content: [
          {
            prompt: "Why did you leave your last job?\n\u4E3A\u4EC0\u4E48\u79BB\u5F00\u4E0A\u4E00\u4EFD\u5DE5\uFF1F"
          },
          {
            prompt: "What is your biggest weakness?\n\u4F60\u6700\u5927\u7684\u7F3A\u70B9\u662F\u4EC0\u4E48\uFF1F"
          },
          {
            prompt: "How much salary do you want?\n\u4F60\u8981\u591A\u5C11\u85AA\u6C34\uFF1F"
          },
          {
            prompt: "Why were you in a stranger's house?\n\u4F60\u4E3A\u4EC0\u4E48\u5728\u964C\u751F\u4EBA\u5BB6\u91CC\uFF1F"
          },
          {
            prompt: "Can you work on Christmas Day?\n\u5723\u8BDE\u8282\u53EF\u4EE5\u4E0A\u73ED\u5417\uFF1F"
          },
          {
            prompt: "Where will you be in five years?\n\u4E94\u5E74\u540E\u4F60\u5728\u54EA\u91CC\uFF1F"
          }
        ],
        minutes: 4,
        ready: true
      },
      {
        id: "new-public-holiday",
        cat: "laugh",
        name: "Invent a Public Holiday",
        nameZh: "\u53D1\u660E\u516C\u5171\u5047\u671F",
        type: "caption",
        icon: "\u{1F38C}",
        tagline: "Malaysia still has room for one more",
        taglineZh: "\u5927\u9A6C\u8FD8\u653E\u5F97\u4E0B\u4E00\u5929",
        rules: [
          "You are the Prime Minister today",
          "Write the funniest answer you can",
          "Everyone votes for a favourite"
        ],
        rulesZh: [
          "\u4ECA\u5929\u4F60\u5F53\u9996\u76F8",
          "\u5199\u51FA\u6700\u597D\u7B11\u7684\u7B54\u6848",
          "\u5927\u5BB6\u6295\u7968\u9009\u6700\u559C\u6B22\u7684"
        ],
        minPlayers: 3,
        tags: [
          "funny",
          "seated",
          "local"
        ],
        options: {
          rounds: 2,
          seconds: 50
        },
        content: [
          {
            prompt: "A new holiday about food\n\u5173\u4E8E\u5403\u7684\u65B0\u5047\u671F"
          },
          {
            prompt: "A new holiday about sleeping\n\u5173\u4E8E\u7761\u89C9\u7684\u65B0\u5047\u671F"
          },
          {
            prompt: "A new holiday for mothers-in-law\n\u5A46\u5A46\u4E08\u6BCD\u5A18\u7684\u65B0\u5047\u671F"
          },
          {
            prompt: "A rule for everyone on Christmas Day\n\u5723\u8BDE\u8282\u5168\u6C11\u65B0\u89C4\u5B9A"
          },
          {
            prompt: "A holiday for people who are single\n\u5355\u8EAB\u4EBA\u58EB\u7684\u65B0\u5047\u671F"
          },
          {
            prompt: "A holiday for traffic jams\n\u585E\u8F66\u7684\u65B0\u5047\u671F"
          }
        ],
        minutes: 4,
        ready: true
      },
      {
        id: "lost-in-dubbing",
        cat: "laugh",
        name: "Bad Christmas Drama",
        nameZh: "\u5723\u8BDE\u516B\u70B9\u6863",
        type: "caption",
        icon: "\u{1F4FA}",
        tagline: "Eight o'clock drama, but with snow",
        taglineZh: "\u516B\u70B9\u6863\u8FDE\u7EED\u5267\uFF0C\u52A0\u4E00\u70B9\u96EA",
        rules: [
          "Write the next line of the drama",
          "Write the funniest answer you can",
          "Everyone votes for a favourite"
        ],
        rulesZh: [
          "\u5199\u51FA\u4E0B\u4E00\u53E5\u53F0\u8BCD",
          "\u5199\u51FA\u6700\u597D\u7B11\u7684\u7B54\u6848",
          "\u5927\u5BB6\u6295\u7968\u9009\u6700\u559C\u6B22\u7684"
        ],
        minPlayers: 3,
        tags: [
          "crazy",
          "funny",
          "seated",
          "shows"
        ],
        options: {
          rounds: 2,
          seconds: 50
        },
        content: [
          {
            prompt: "'Rudolph is not your real son!' '...'\n\u300C\u9C81\u9053\u592B\u4E0D\u662F\u4F60\u4EB2\u751F\u7684\uFF01\u300D\u300C\u2026\u2026\u300D"
          },
          {
            prompt: "'You ate the last curry puff?' '...'\n\u300C\u4F60\u5403\u4E86\u6700\u540E\u4E00\u4E2A\u5496\u55B1\u89D2\uFF1F\u300D\u300C\u2026\u2026\u300D"
          },
          {
            prompt: "'I came back to take the company.' '...'\n\u300C\u6211\u56DE\u6765\u662F\u8981\u62FF\u56DE\u516C\u53F8\u3002\u300D\u300C\u2026\u2026\u300D"
          },
          {
            prompt: "'The doctor says you have three days.' '...'\n\u300C\u533B\u751F\u8BF4\u4F60\u53EA\u5269\u4E09\u5929\u3002\u300D\u300C\u2026\u2026\u300D"
          },
          {
            prompt: "'Santa, who is this woman?' '...'\n\u300C\u5723\u8BDE\u8001\u4EBA\uFF0C\u8FD9\u5973\u4EBA\u662F\u8C01\uFF1F\u300D\u300C\u2026\u2026\u300D"
          },
          {
            prompt: "'Give me five million and leave him.' '...'\n\u300C\u4E94\u767E\u4E07\uFF0C\u79BB\u5F00\u6211\u513F\u5B50\u3002\u300D\u300C\u2026\u2026\u300D"
          }
        ],
        minutes: 4,
        ready: true
      },
      {
        id: "complaint-box",
        cat: "laugh",
        name: "North Pole Complaint Box",
        nameZh: "\u5317\u6781\u6295\u8BC9\u7BB1",
        type: "caption",
        icon: "\u{1F4EE}",
        tagline: "Your complaint is important, please hold",
        taglineZh: "\u60A8\u7684\u6295\u8BC9\u5F88\u91CD\u8981\uFF0C\u8BF7\u7A0D\u7B49",
        rules: [
          "You are an elf with a complaint",
          "Write the funniest answer you can",
          "Everyone votes for a favourite"
        ],
        rulesZh: [
          "\u4F60\u662F\u6709\u8BDD\u8981\u8BF4\u7684\u7CBE\u7075",
          "\u5199\u51FA\u6700\u597D\u7B11\u7684\u7B54\u6848",
          "\u5927\u5BB6\u6295\u7968\u9009\u6700\u559C\u6B22\u7684"
        ],
        minPlayers: 3,
        tags: [
          "funny",
          "seated"
        ],
        options: {
          rounds: 2,
          seconds: 50
        },
        content: [
          {
            prompt: "Complain about Santa's singing\n\u6295\u8BC9\u5723\u8BDE\u8001\u4EBA\u5531\u6B4C"
          },
          {
            prompt: "Complain about the staff canteen\n\u6295\u8BC9\u5458\u5DE5\u98DF\u5802"
          },
          {
            prompt: "Complain about the weather\n\u6295\u8BC9\u5929\u6C14"
          },
          {
            prompt: "Complain about your annual bonus\n\u6295\u8BC9\u5E74\u7EC8\u82B1\u7EA2"
          },
          {
            prompt: "Complain about a reindeer\n\u6295\u8BC9\u4E00\u53EA\u9A6F\u9E7F"
          },
          {
            prompt: "Complain about the uniform\n\u6295\u8BC9\u5236\u670D"
          }
        ],
        minutes: 4,
        ready: true
      },
      {
        id: "crazy-would-you",
        cat: "together",
        name: "Would You Rather, Santa Edition",
        nameZh: "\u5723\u8BDE\u4E8C\u9009\u4E00\u75AF\u72C2\u7248",
        type: "vote",
        icon: "\u{1F608}",
        tagline: "Both are bad. Choose.",
        taglineZh: "\u4E24\u4E2A\u90FD\u60E8\uFF0C\u9009\u4E00\u4E2A",
        rules: [
          "Two crazy choices appear",
          "Pick what most people will pick",
          "Match the majority to score"
        ],
        rulesZh: [
          "\u51FA\u73B0\u4E24\u4E2A\u75AF\u72C2\u9009\u62E9",
          "\u9009\u4F60\u89C9\u5F97\u6700\u591A\u4EBA\u9009\u7684",
          "\u548C\u591A\u6570\u4EBA\u4E00\u6837\u5C31\u5F97\u5206"
        ],
        minPlayers: 3,
        tags: [
          "crazy",
          "funny",
          "seated"
        ],
        options: {
          rounds: 5,
          seconds: 15,
          of: "options",
          win: "majority"
        },
        content: [
          {
            q: "Forever\n\u4ECE\u6B64\u4EE5\u540E",
            options: [
              "Bubble tea with no pearls\n\u73CD\u5976\u6CA1\u6709\u73CD\u73E0",
              "Nasi lemak with no sambal\n\u6930\u6D46\u996D\u6CA1\u6709\u53C2\u5DF4"
            ]
          },
          {
            q: "Your nose\n\u4F60\u7684\u9F3B\u5B50",
            options: [
              "Glows red like Rudolph\n\u50CF\u9C81\u9053\u592B\u53D1\u7EA2\u5149",
              "Rings like a bell\n\u50CF\u94C3\u94DB\u4F1A\u54CD"
            ]
          },
          {
            q: "Every day in Malaysia\n\u5728\u5927\u9A6C\u6BCF\u5929",
            options: [
              "Wear a full Santa suit\n\u7A7F\u5168\u5957\u5723\u8BDE\u670D",
              "Carry a Christmas tree\n\u625B\u4E00\u68F5\u5723\u8BDE\u6811"
            ]
          },
          {
            q: "For one year\n\u4E00\u5E74\u5185",
            options: [
              "No handphone\n\u6CA1\u6709\u624B\u673A",
              "No air-con\n\u6CA1\u6709\u51B7\u6C14"
            ]
          },
          {
            q: "At your wedding\n\u4F60\u7684\u5A5A\u793C",
            options: [
              "Santa sings all night\n\u5723\u8BDE\u8001\u4EBA\u5531\u6574\u665A",
              "Rudolph drives you home\n\u9C81\u9053\u592B\u8F7D\u4F60\u56DE\u5BB6"
            ]
          },
          {
            q: "Every meal\n\u6BCF\u4E00\u9910",
            options: [
              "Too spicy\n\u592A\u8FA3",
              "Too sweet\n\u592A\u751C"
            ]
          },
          {
            q: "You must live with\n\u4F60\u5FC5\u987B\u540C\u4F4F",
            options: [
              "Eight noisy elves\n\u516B\u4E2A\u5435\u95F9\u7CBE\u7075",
              "One strict auntie\n\u4E00\u4E2A\u4E25\u683C\u5B89\u5A23"
            ]
          },
          {
            q: "Choose a power\n\u9009\u4E00\u4E2A\u80FD\u529B",
            options: [
              "Always find parking\n\u6C38\u8FDC\u627E\u5230\u8F66\u4F4D",
              "Never queue again\n\u6C38\u8FDC\u4E0D\u7528\u6392\u961F"
            ]
          },
          {
            q: "For Christmas dinner\n\u5723\u8BDE\u5927\u9910",
            options: [
              "Durian turkey\n\u69B4\u83B2\u706B\u9E21",
              "Cheese curry log cake\n\u829D\u58EB\u5496\u55B1\u6811\u6850\u86CB\u7CD5"
            ]
          },
          {
            q: "On a stage\n\u5728\u53F0\u4E0A",
            options: [
              "Dance alone\n\u4E00\u4E2A\u4EBA\u8DF3\u821E",
              "Sing without music\n\u6CA1\u6709\u97F3\u4E50\u5531\u6B4C"
            ]
          }
        ],
        minutes: 3,
        ready: true
      },
      {
        id: "overrated",
        cat: "together",
        name: "Overrated or Underrated?",
        nameZh: "\u9AD8\u4F30\u8FD8\u662F\u4F4E\u4F30",
        type: "vote",
        icon: "\u2696\uFE0F",
        tagline: "Friendships may end here",
        taglineZh: "\u53CB\u60C5\u53EF\u80FD\u5230\u6B64\u4E3A\u6B62",
        rules: [
          "A thing appears on the TV",
          "Overrated or underrated?",
          "Match the majority to score"
        ],
        rulesZh: [
          "\u7535\u89C6\u51FA\u73B0\u4E00\u6837\u4E1C\u897F",
          "\u88AB\u9AD8\u4F30\u8FD8\u662F\u4F4E\u4F30\uFF1F",
          "\u548C\u591A\u6570\u4EBA\u4E00\u6837\u5C31\u5F97\u5206"
        ],
        minPlayers: 3,
        tags: [
          "easy",
          "funny",
          "calm",
          "seated"
        ],
        options: {
          rounds: 5,
          seconds: 15,
          of: "options",
          win: "majority"
        },
        content: [
          {
            q: "Durian\n\u69B4\u83B2",
            options: [
              "Overrated\n\u9AD8\u4F30\u4E86",
              "Underrated\n\u4F4E\u4F30\u4E86"
            ]
          },
          {
            q: "Christmas shopping\n\u5723\u8BDE\u8D2D\u7269",
            options: [
              "Overrated\n\u9AD8\u4F30\u4E86",
              "Underrated\n\u4F4E\u4F30\u4E86"
            ]
          },
          {
            q: "Karaoke\n\u5531K",
            options: [
              "Overrated\n\u9AD8\u4F30\u4E86",
              "Underrated\n\u4F4E\u4F30\u4E86"
            ]
          },
          {
            q: "Genting trips\n\u53BB\u4E91\u9876",
            options: [
              "Overrated\n\u9AD8\u4F30\u4E86",
              "Underrated\n\u4F4E\u4F30\u4E86"
            ]
          },
          {
            q: "Sleeping early\n\u65E9\u7761",
            options: [
              "Overrated\n\u9AD8\u4F30\u4E86",
              "Underrated\n\u4F4E\u4F30\u4E86"
            ]
          },
          {
            q: "Real snow\n\u771F\u7684\u96EA",
            options: [
              "Overrated\n\u9AD8\u4F30\u4E86",
              "Underrated\n\u4F4E\u4F30\u4E86"
            ]
          },
          {
            q: "Hotpot in hot weather\n\u5927\u70ED\u5929\u5403\u706B\u9505",
            options: [
              "Overrated\n\u9AD8\u4F30\u4E86",
              "Underrated\n\u4F4E\u4F30\u4E86"
            ]
          },
          {
            q: "New Year countdowns\n\u8DE8\u5E74\u5012\u6570",
            options: [
              "Overrated\n\u9AD8\u4F30\u4E86",
              "Underrated\n\u4F4E\u4F30\u4E86"
            ]
          },
          {
            q: "Hot water\n\u559D\u70ED\u6C34",
            options: [
              "Overrated\n\u9AD8\u4F30\u4E86",
              "Underrated\n\u4F4E\u4F30\u4E86"
            ]
          },
          {
            q: "Christmas cake with fruit\n\u6C34\u679C\u5723\u8BDE\u86CB\u7CD5",
            options: [
              "Overrated\n\u9AD8\u4F30\u4E86",
              "Underrated\n\u4F4E\u4F30\u4E86"
            ]
          }
        ],
        minutes: 3,
        ready: true
      },
      {
        id: "red-flag",
        cat: "together",
        name: "Red Flag, Green Flag",
        nameZh: "\u7EA2\u65D7\u7EFF\u65D7",
        type: "vote",
        icon: "\u{1F6A9}",
        tagline: "Would you still date Santa?",
        taglineZh: "\u4F60\u8FD8\u8981\u8DDF\u5723\u8BDE\u8001\u4EBA\u7EA6\u4F1A\u5417\uFF1F",
        rules: [
          "Santa's dating habit appears",
          "Red flag or green flag?",
          "Match the majority to score"
        ],
        rulesZh: [
          "\u51FA\u73B0\u5723\u8BDE\u8001\u4EBA\u7684\u7EA6\u4F1A\u4E60\u60EF",
          "\u6263\u5206\u8FD8\u662F\u52A0\u5206\uFF1F",
          "\u548C\u591A\u6570\u4EBA\u4E00\u6837\u5C31\u5F97\u5206"
        ],
        minPlayers: 3,
        tags: [
          "easy",
          "funny",
          "calm",
          "seated"
        ],
        options: {
          rounds: 5,
          seconds: 15,
          of: "options",
          win: "majority"
        },
        content: [
          {
            q: "He brings his mum on the first date\n\u7B2C\u4E00\u6B21\u7EA6\u4F1A\u5E26\u5988\u5988\u6765",
            options: [
              "Red flag\n\u7EA2\u65D7\uFF0C\u5FEB\u8DD1",
              "Green flag\n\u7EFF\u65D7\uFF0C\u53EF\u4EE5"
            ]
          },
          {
            q: "He eats durian in the car\n\u5728\u8F66\u91CC\u5403\u69B4\u83B2",
            options: [
              "Red flag\n\u7EA2\u65D7\uFF0C\u5FEB\u8DD1",
              "Green flag\n\u7EFF\u65D7\uFF0C\u53EF\u4EE5"
            ]
          },
          {
            q: "He replies with only 'OK'\n\u6BCF\u6B21\u53EA\u56DE OK",
            options: [
              "Red flag\n\u7EA2\u65D7\uFF0C\u5FEB\u8DD1",
              "Green flag\n\u7EFF\u65D7\uFF0C\u53EF\u4EE5"
            ]
          },
          {
            q: "He always pays the bill\n\u6BCF\u6B21\u90FD\u62A2\u7740\u4ED8\u94B1",
            options: [
              "Red flag\n\u7EA2\u65D7\uFF0C\u5FEB\u8DD1",
              "Green flag\n\u7EFF\u65D7\uFF0C\u53EF\u4EE5"
            ]
          },
          {
            q: "He works only one day a year\n\u4E00\u5E74\u53EA\u4E0A\u73ED\u4E00\u5929",
            options: [
              "Red flag\n\u7EA2\u65D7\uFF0C\u5FEB\u8DD1",
              "Green flag\n\u7EFF\u65D7\uFF0C\u53EF\u4EE5"
            ]
          },
          {
            q: "He knows when you are sleeping\n\u4ED6\u77E5\u9053\u4F60\u51E0\u65F6\u7761\u89C9",
            options: [
              "Red flag\n\u7EA2\u65D7\uFF0C\u5FEB\u8DD1",
              "Green flag\n\u7EFF\u65D7\uFF0C\u53EF\u4EE5"
            ]
          },
          {
            q: "He talks to his reindeer\n\u4ED6\u8DDF\u9A6F\u9E7F\u804A\u5929",
            options: [
              "Red flag\n\u7EA2\u65D7\uFF0C\u5FEB\u8DD1",
              "Green flag\n\u7EFF\u65D7\uFF0C\u53EF\u4EE5"
            ]
          },
          {
            q: "He takes photos before eating\n\u5403\u4E4B\u524D\u4E00\u5B9A\u62CD\u7167",
            options: [
              "Red flag\n\u7EA2\u65D7\uFF0C\u5FEB\u8DD1",
              "Green flag\n\u7EFF\u65D7\uFF0C\u53EF\u4EE5"
            ]
          },
          {
            q: "He waters down the soup\n\u4ED6\u5728\u6C64\u91CC\u52A0\u6C34",
            options: [
              "Red flag\n\u7EA2\u65D7\uFF0C\u5FEB\u8DD1",
              "Green flag\n\u7EFF\u65D7\uFF0C\u53EF\u4EE5"
            ]
          },
          {
            q: "He folds plastic bags into triangles\n\u4ED6\u628A\u5851\u6599\u888B\u6298\u6210\u4E09\u89D2\u5F62",
            options: [
              "Red flag\n\u7EA2\u65D7\uFF0C\u5FEB\u8DD1",
              "Green flag\n\u7EFF\u65D7\uFF0C\u53EF\u4EE5"
            ]
          }
        ],
        minutes: 3,
        ready: true
      },
      {
        id: "lone-snowflake",
        cat: "together",
        name: "Lone Snowflake",
        nameZh: "\u72EC\u4E00\u65E0\u4E8C\u7684\u96EA\u82B1",
        type: "vote",
        icon: "\u2744\uFE0F",
        tagline: "Be special, like your mum said",
        taglineZh: "\u8981\u7279\u522B\uFF0C\u50CF\u5988\u5988\u8BF4\u7684",
        rules: [
          "Pick one answer in secret",
          "You want what nobody else picks",
          "The least popular pick scores"
        ],
        rulesZh: [
          "\u5077\u5077\u9009\u4E00\u4E2A\u7B54\u6848",
          "\u8981\u9009\u522B\u4EBA\u4E0D\u9009\u7684",
          "\u6700\u5C11\u4EBA\u9009\u7684\u5F97\u5206"
        ],
        minPlayers: 3,
        tags: [
          "easy",
          "calm",
          "luck",
          "seated",
          "family"
        ],
        options: {
          rounds: 5,
          seconds: 15,
          of: "options",
          win: "minority"
        },
        content: [
          {
            q: "Pick a number\n\u9009\u4E00\u4E2A\u6570\u5B57",
            options: [
              "1",
              "2",
              "3",
              "4"
            ]
          },
          {
            q: "Pick a bauble\n\u9009\u4E00\u4E2A\u5723\u8BDE\u7403",
            options: [
              "Red\n\u7EA2",
              "Gold\n\u91D1",
              "Green\n\u7EFF",
              "Blue\n\u84DD"
            ]
          },
          {
            q: "Pick a reindeer job\n\u9009\u9A6F\u9E7F\u7684\u5DE5\u4F5C",
            options: [
              "Front\n\u5E26\u5934",
              "Back\n\u6BBF\u540E",
              "Left\n\u5DE6\u8FB9",
              "Right\n\u53F3\u8FB9"
            ]
          },
          {
            q: "Pick a drink\n\u9009\u4E00\u676F\u996E\u6599",
            options: [
              "Kopi\n\u5496\u5561",
              "Teh\n\u8336",
              "Milo\n\u7F8E\u7984",
              "Barley\n\u858F\u7C73\u6C34"
            ]
          },
          {
            q: "Pick a seat in the car\n\u9009\u8F66\u4E0A\u5EA7\u4F4D",
            options: [
              "Driver\n\u53F8\u673A",
              "Front\n\u524D\u5EA7",
              "Window\n\u7A97\u8FB9",
              "Middle\n\u4E2D\u95F4"
            ]
          },
          {
            q: "Pick a stocking\n\u9009\u4E00\u53EA\u889C\u5B50",
            options: [
              "Big\n\u5927",
              "Small\n\u5C0F",
              "Smelly\n\u81ED",
              "Torn\n\u7834"
            ]
          },
          {
            q: "Pick a mahjong tile\n\u9009\u4E00\u5F20\u9EBB\u5C06",
            options: [
              "East\n\u4E1C",
              "South\n\u5357",
              "West\n\u897F",
              "North\n\u5317"
            ]
          },
          {
            q: "Pick a door\n\u9009\u4E00\u6247\u95E8",
            options: [
              "A",
              "B",
              "C",
              "D"
            ]
          },
          {
            q: "Pick a dessert\n\u9009\u751C\u54C1",
            options: [
              "Cendol\n\u714E\u854A",
              "Tau fu fah\n\u8C46\u8150\u82B1",
              "Log cake\n\u6811\u6850\u86CB\u7CD5",
              "Tang yuan\n\u6C64\u5706"
            ]
          },
          {
            q: "Pick a time to eat\n\u9009\u5403\u996D\u65F6\u95F4",
            options: [
              "6 PM",
              "8 PM",
              "10 PM",
              "2 AM"
            ]
          }
        ],
        minutes: 3,
        ready: true
      },
      {
        id: "family-job-fair",
        cat: "together",
        name: "Family Job Fair",
        nameZh: "\u5BB6\u5EAD\u62DB\u8058\u4F1A",
        type: "vote",
        icon: "\u{1F454}",
        tagline: "Hiring now, no experience, no salary",
        taglineZh: "\u73B0\u5728\u8BF7\u4EBA\uFF0C\u6CA1\u7ECF\u9A8C\u6CA1\u85AA\u6C34",
        rules: [
          "The TV offers a strange job",
          "Vote who fits it best",
          "Pick the winner to score"
        ],
        rulesZh: [
          "\u7535\u89C6\u51FA\u73B0\u5947\u602A\u7684\u5DE5\u4F5C",
          "\u6295\u7968\u9009\u6700\u9002\u5408\u7684\u4EBA",
          "\u6295\u4E2D\u5F53\u9009\u7684\u4EBA\u5C31\u5F97\u5206"
        ],
        minPlayers: 4,
        tags: [
          "easy",
          "funny",
          "calm",
          "seated",
          "family"
        ],
        options: {
          rounds: 5,
          seconds: 15,
          of: "players",
          win: "majority"
        },
        content: [
          {
            q: "Santa's lawyer\n\u5723\u8BDE\u8001\u4EBA\u7684\u5F8B\u5E08"
          },
          {
            q: "Professional queue person\n\u4E13\u4E1A\u6392\u961F\u5458"
          },
          {
            q: "Karaoke judge\n\u5531K\u8BC4\u5BA1"
          },
          {
            q: "Bodyguard for the turkey\n\u706B\u9E21\u7684\u4FDD\u9556"
          },
          {
            q: "Fortune teller\n\u7B97\u547D\u5E08"
          },
          {
            q: "Live-selling host\n\u76F4\u64AD\u5356\u8D27\u4E3B\u6301"
          },
          {
            q: "Reindeer driving teacher\n\u9A6F\u9E7F\u9A7E\u9A76\u6559\u7EC3"
          },
          {
            q: "Ghost in a haunted house\n\u9B3C\u5C4B\u91CC\u7684\u9B3C"
          },
          {
            q: "Food tester\n\u8BD5\u5403\u5458"
          },
          {
            q: "Person who presses the lift button\n\u6309\u7535\u68AF\u7684\u4EBA"
          }
        ],
        minutes: 3,
        ready: true
      },
      {
        id: "lost-in-genting",
        cat: "together",
        name: "Lost in Genting Fog",
        nameZh: "\u8FF7\u5931\u4E91\u9876\u5927\u96FE",
        type: "vote",
        icon: "\u{1F32B}\uFE0F",
        tagline: "No signal, one Maggi, fifteen people",
        taglineZh: "\u6CA1\u4FE1\u53F7\uFF0C\u4E00\u5305\u5FEB\u719F\u9762\uFF0C\u5341\u4E94\u4E2A\u4EBA",
        rules: [
          "A survival question appears",
          "Vote for one of the names",
          "Pick the winner to score"
        ],
        rulesZh: [
          "\u51FA\u73B0\u4E00\u9053\u6C42\u751F\u95EE\u9898",
          "\u6295\u7968\u9009\u4E00\u4E2A\u540D\u5B57",
          "\u6295\u4E2D\u5F53\u9009\u7684\u4EBA\u5C31\u5F97\u5206"
        ],
        minPlayers: 4,
        tags: [
          "easy",
          "funny",
          "calm",
          "seated",
          "food",
          "local"
        ],
        options: {
          rounds: 5,
          seconds: 15,
          of: "players",
          win: "majority"
        },
        content: [
          {
            q: "Who eats the last Maggi in secret?\n\u8C01\u4F1A\u5077\u5403\u6700\u540E\u4E00\u5305\u9762\uFF1F"
          },
          {
            q: "Who becomes the leader?\n\u8C01\u4F1A\u5F53\u961F\u957F\uFF1F"
          },
          {
            q: "Who cries first?\n\u8C01\u4F1A\u5148\u54ED\uFF1F"
          },
          {
            q: "Who makes friends with a monkey?\n\u8C01\u4F1A\u8DDF\u7334\u5B50\u505A\u670B\u53CB\uFF1F"
          },
          {
            q: "Who still takes selfies?\n\u8C01\u8FD8\u5728\u81EA\u62CD\uFF1F"
          },
          {
            q: "Who finds the way out?\n\u8C01\u4F1A\u627E\u5230\u51FA\u8DEF\uFF1F"
          },
          {
            q: "Who says 'I told you so'?\n\u8C01\u4F1A\u8BF4\u300C\u6211\u65E9\u5C31\u8BB2\u4E86\u300D?"
          },
          {
            q: "Who walks the wrong way, very confidently?\n\u8C01\u4F1A\u81EA\u4FE1\u5730\u8D70\u9519\u8DEF\uFF1F"
          },
          {
            q: "Who brought ten bags for one day?\n\u8C01\u4E00\u5929\u5E26\u5341\u4E2A\u5305\uFF1F"
          },
          {
            q: "Who sleeps through everything?\n\u8C01\u4F1A\u4E00\u8DEF\u7761\u5230\u5E95\uFF1F"
          }
        ],
        minutes: 3,
        ready: true
      },
      {
        id: "phone-secrets",
        cat: "together",
        name: "Phone Secrets",
        nameZh: "\u624B\u673A\u79D8\u5BC6",
        type: "vote",
        icon: "\u{1F4F1}",
        tagline: "Nobody show your screen",
        taglineZh: "\u8C01\u90FD\u4E0D\u8981\u7ED9\u4EBA\u770B\u5C4F\u5E55",
        rules: [
          "A phone habit appears",
          "Vote who it sounds like",
          "Pick the winner to score"
        ],
        rulesZh: [
          "\u51FA\u73B0\u4E00\u4E2A\u624B\u673A\u4E60\u60EF",
          "\u6295\u7968\u9009\u6700\u50CF\u7684\u4EBA",
          "\u6295\u4E2D\u5F53\u9009\u7684\u4EBA\u5C31\u5F97\u5206"
        ],
        minPlayers: 4,
        tags: [
          "easy",
          "funny",
          "calm",
          "seated"
        ],
        options: {
          rounds: 5,
          seconds: 15,
          of: "players",
          win: "majority"
        },
        content: [
          {
            q: "Has over 1,000 unread messages\n\u6709\u4E00\u5343\u591A\u6761\u672A\u8BFB"
          },
          {
            q: "Sends good morning pictures\n\u4F1A\u53D1\u65E9\u5B89\u56FE"
          },
          {
            q: "Types with one finger\n\u7528\u4E00\u53EA\u624B\u6307\u6253\u5B57"
          },
          {
            q: "Sends voice messages of three minutes\n\u53D1\u4E09\u5206\u949F\u8BED\u97F3"
          },
          {
            q: "Always has 3% battery\n\u7535\u91CF\u6C38\u8FDC\u5269 3%"
          },
          {
            q: "Buys things online at 2 AM\n\u534A\u591C\u4E24\u70B9\u7F51\u8D2D"
          },
          {
            q: "Films every meal\n\u6BCF\u9910\u90FD\u62CD"
          },
          {
            q: "Reads but never replies\n\u5DF2\u8BFB\u4E0D\u56DE"
          },
          {
            q: "Has 40 selfies from today\n\u4ECA\u5929\u5DF2\u7ECF\u81EA\u62CD\u56DB\u5341\u5F20"
          },
          {
            q: "Knows all the family gossip first\n\u6700\u5148\u77E5\u9053\u5BB6\u65CF\u516B\u5366"
          }
        ],
        minutes: 3,
        ready: true
      },
      {
        id: "santas-secret-menu",
        cat: "together",
        name: "Santa Orders for the Table",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u5E2E\u5168\u684C\u70B9\u83DC",
        type: "vote",
        icon: "\u{1F958}",
        tagline: "'Anything' is not a dish",
        taglineZh: "\u300C\u968F\u4FBF\u300D\u4E0D\u662F\u4E00\u9053\u83DC",
        rules: [
          "Everyone picks for the whole table",
          "Guess what most people choose",
          "Match the majority to score"
        ],
        rulesZh: [
          "\u5927\u5BB6\u4E00\u8D77\u5E2E\u5168\u684C\u70B9\u83DC",
          "\u731C\u6700\u591A\u4EBA\u4F1A\u9009\u4EC0\u4E48",
          "\u548C\u591A\u6570\u4EBA\u4E00\u6837\u5C31\u5F97\u5206"
        ],
        minPlayers: 3,
        tags: [
          "easy",
          "calm",
          "seated",
          "food"
        ],
        options: {
          rounds: 5,
          seconds: 15,
          of: "options",
          win: "majority"
        },
        content: [
          {
            q: "Soup\n\u6C64",
            options: [
              "Tom yam\n\u4E1C\u708E",
              "Herbal chicken\n\u836F\u6750\u9E21\u6C64",
              "Lotus root\n\u83B2\u85D5\u6C64"
            ]
          },
          {
            q: "Vegetable\n\u9752\u83DC",
            options: [
              "Kangkung\n\u8579\u83DC",
              "Broccoli\n\u897F\u5170\u82B1",
              "Beansprouts\n\u8C46\u82BD"
            ]
          },
          {
            q: "Meat\n\u8089\u7C7B",
            options: [
              "Sweet and sour pork\n\u5495\u565C\u8089",
              "Roast duck\n\u70E7\u9E2D",
              "Turkey\n\u706B\u9E21"
            ]
          },
          {
            q: "Fish\n\u9C7C",
            options: [
              "Steamed\n\u6E05\u84B8",
              "Fried\n\u6CB9\u70B8",
              "Assam\n\u4E9A\u53C2"
            ]
          },
          {
            q: "Carbs\n\u4E3B\u98DF",
            options: [
              "White rice\n\u767D\u996D",
              "Fried rice\n\u7092\u996D",
              "Noodles\n\u9762"
            ]
          },
          {
            q: "Drink\n\u996E\u6599",
            options: [
              "Chinese tea\n\u4E2D\u56FD\u8336",
              "Lime juice\n\u9178\u67D1\u6C34",
              "Coconut\n\u6930\u6C34"
            ]
          },
          {
            q: "Dessert\n\u751C\u54C1",
            options: [
              "Fruit\n\u6C34\u679C",
              "Red bean soup\n\u7EA2\u8C46\u6C99",
              "Ice cream\n\u96EA\u7CD5"
            ]
          },
          {
            q: "Spicy level\n\u8FA3\u5EA6",
            options: [
              "None\n\u4E0D\u8FA3",
              "A little\n\u5C0F\u8FA3",
              "Extra\n\u8D85\u8FA3"
            ]
          },
          {
            q: "Who pays?\n\u8C01\u4ED8\u94B1\uFF1F",
            options: [
              "Split it\n\u5206\u5F00\u4ED8",
              "The oldest\n\u6700\u5E74\u957F\u7684",
              "The loser\n\u8F93\u7684\u4EBA"
            ]
          },
          {
            q: "Leftovers?\n\u5269\u83DC\uFF1F",
            options: [
              "Take home\n\u6253\u5305",
              "Finish now\n\u73B0\u5728\u5403\u5B8C",
              "Leave it\n\u7559\u7740"
            ]
          }
        ],
        minutes: 3,
        ready: true
      },
      {
        id: "undercover-santa-shift",
        cat: "bluff",
        name: "Undercover at Work",
        nameZh: "\u5367\u5E95\u4E0A\u73ED\u8BB0",
        type: "imposter",
        icon: "\u{1F575}\uFE0F",
        tagline: "Someone here does a different job",
        taglineZh: "\u6709\u4EBA\u7684\u5DE5\u4F5C\u4E0D\u4E00\u6837",
        rules: [
          "Everyone gets a job, one is different",
          "Say one thing you did at work today",
          "Vote for the odd one out"
        ],
        rulesZh: [
          "\u5927\u5BB6\u62FF\u5230\u804C\u4E1A\uFF0C\u6709\u4EBA\u4E0D\u540C",
          "\u8BF4\u4E00\u4EF6\u4ECA\u5929\u4E0A\u73ED\u505A\u7684\u4E8B",
          "\u6295\u7968\u627E\u51FA\u4E0D\u540C\u7684\u4EBA"
        ],
        minPlayers: 4,
        tags: [
          "competitive",
          "funny",
          "seated"
        ],
        options: {
          rounds: 2,
          talkSeconds: 100
        },
        content: [
          {
            word: "Taxi driver\n\u5FB7\u58EB\u53F8\u673A",
            other: "Bus driver\n\u5DF4\u58EB\u53F8\u673A"
          },
          {
            word: "Doctor\n\u533B\u751F",
            other: "Dentist\n\u7259\u533B"
          },
          {
            word: "Singer\n\u6B4C\u624B",
            other: "Radio DJ\n\u7535\u53F0DJ"
          },
          {
            word: "Teacher\n\u8001\u5E08",
            other: "Tuition teacher\n\u8865\u4E60\u8001\u5E08"
          },
          {
            word: "Santa Claus\n\u5723\u8BDE\u8001\u4EBA",
            other: "Postman\n\u90AE\u5DEE"
          },
          {
            word: "Barber\n\u7406\u53D1\u5E08",
            other: "Gardener\n\u56ED\u4E01"
          },
          {
            word: "Chef\n\u53A8\u5E08",
            other: "Food blogger\n\u7F8E\u98DF\u535A\u4E3B"
          },
          {
            word: "Policeman\n\u8B66\u5BDF",
            other: "Security guard\n\u4FDD\u5B89"
          },
          {
            word: "Actor\n\u6F14\u5458",
            other: "Lawyer\n\u5F8B\u5E08"
          },
          {
            word: "Lion dancer\n\u821E\u72EE\u5458",
            other: "Gym coach\n\u5065\u8EAB\u6559\u7EC3"
          }
        ],
        minutes: 5,
        ready: true
      },
      {
        id: "lizard-stocking",
        cat: "luck",
        name: "Lizard in the Stocking",
        nameZh: "\u889C\u5B50\u91CC\u7684\u58C1\u864E",
        type: "spot",
        icon: "\u{1F98E}",
        tagline: "Tail still moving",
        taglineZh: "\u5C3E\u5DF4\u8FD8\u5728\u52A8",
        rules: [
          "Pick a stocking to put your hand in",
          "One of them has a lizard",
          "No lizard, you score"
        ],
        rulesZh: [
          "\u9009\u4E00\u53EA\u889C\u5B50\u4F38\u624B\u8FDB\u53BB",
          "\u5176\u4E2D\u4E00\u53EA\u6709\u58C1\u864E",
          "\u6CA1\u6478\u5230\u5C31\u5F97\u5206"
        ],
        minPlayers: 2,
        tags: [
          "easy",
          "crazy",
          "luck",
          "seated",
          "gifts",
          "animals"
        ],
        options: {
          rounds: 5,
          seconds: 10,
          bad: 1
        },
        content: [
          {
            q: "It is moving a little.\n\u5B83\u52A8\u4E86\u4E00\u4E0B\u3002",
            options: [
              "Red stocking\n\u7EA2\u889C\u5B50",
              "Green stocking\n\u7EFF\u889C\u5B50",
              "Gold stocking\n\u91D1\u889C\u5B50"
            ]
          },
          {
            q: "You hear 'tsk tsk tsk'.\n\u4F60\u542C\u5230\u300C\u5567\u5567\u5567\u300D\u3002",
            options: [
              "Red stocking\n\u7EA2\u889C\u5B50",
              "Green stocking\n\u7EFF\u889C\u5B50",
              "Gold stocking\n\u91D1\u889C\u5B50"
            ]
          },
          {
            q: "Auntie is already standing on the chair.\n\u5B89\u5A23\u5DF2\u7ECF\u7AD9\u5728\u6905\u5B50\u4E0A\u4E86\u3002",
            options: [
              "Red stocking\n\u7EA2\u889C\u5B50",
              "Green stocking\n\u7EFF\u889C\u5B50",
              "Gold stocking\n\u91D1\u889C\u5B50"
            ]
          },
          {
            q: "One of them feels cold.\n\u6709\u4E00\u53EA\u51C9\u51C9\u7684\u3002",
            options: [
              "Red stocking\n\u7EA2\u889C\u5B50",
              "Green stocking\n\u7EFF\u889C\u5B50",
              "Gold stocking\n\u91D1\u889C\u5B50"
            ]
          },
          {
            q: "The cat is staring at all three.\n\u732B\u76EF\u7740\u4E09\u53EA\u770B\u3002",
            options: [
              "Red stocking\n\u7EA2\u889C\u5B50",
              "Green stocking\n\u7EFF\u889C\u5B50",
              "Gold stocking\n\u91D1\u889C\u5B50"
            ]
          },
          {
            q: "Mum says it brings good luck.\n\u5988\u5988\u8BF4\u4F1A\u5E26\u6765\u597D\u8FD0\u3002",
            options: [
              "Red stocking\n\u7EA2\u889C\u5B50",
              "Green stocking\n\u7EFF\u889C\u5B50",
              "Gold stocking\n\u91D1\u889C\u5B50"
            ]
          },
          {
            q: "Uncle dares you.\n\u5B89\u54E5\u8BF4\u4F60\u4E0D\u6562\u3002",
            options: [
              "Red stocking\n\u7EA2\u889C\u5B50",
              "Green stocking\n\u7EFF\u889C\u5B50",
              "Gold stocking\n\u91D1\u889C\u5B50"
            ]
          },
          {
            q: "Last chance to wash your hands.\n\u6700\u540E\u6D17\u624B\u673A\u4F1A\u3002",
            options: [
              "Red stocking\n\u7EA2\u889C\u5B50",
              "Green stocking\n\u7EFF\u889C\u5B50",
              "Gold stocking\n\u91D1\u889C\u5B50"
            ]
          },
          {
            q: "It was on the ceiling a minute ago.\n\u521A\u624D\u8FD8\u5728\u5929\u82B1\u677F\u3002",
            options: [
              "Red stocking\n\u7EA2\u889C\u5B50",
              "Green stocking\n\u7EFF\u889C\u5B50",
              "Gold stocking\n\u91D1\u889C\u5B50"
            ]
          },
          {
            q: "Something dropped. Do not look.\n\u6709\u4E1C\u897F\u6389\u4E0B\u6765\uFF0C\u522B\u770B\u3002",
            options: [
              "Red stocking\n\u7EA2\u889C\u5B50",
              "Green stocking\n\u7EFF\u889C\u5B50",
              "Gold stocking\n\u91D1\u889C\u5B50"
            ]
          }
        ],
        minutes: 2,
        ready: true
      },
      {
        id: "lift-roulette",
        cat: "luck",
        name: "Which Lift Is Stuck?",
        nameZh: "\u54EA\u90E8\u7535\u68AF\u4F1A\u5361",
        type: "spot",
        icon: "\u{1F3E2}",
        tagline: "Everyone is holding hot food",
        taglineZh: "\u5927\u5BB6\u90FD\u62FF\u7740\u70ED\u98DF",
        rules: [
          "Four lifts, choose one",
          "Two of them get stuck",
          "Reach the party to score"
        ],
        rulesZh: [
          "\u56DB\u90E8\u7535\u68AF\u9009\u4E00\u90E8",
          "\u5176\u4E2D\u4E24\u90E8\u4F1A\u5361\u4F4F",
          "\u5230\u5F97\u4E86\u6D3E\u5BF9\u5C31\u5F97\u5206"
        ],
        minPlayers: 2,
        tags: [
          "easy",
          "funny",
          "calm",
          "luck",
          "seated",
          "food"
        ],
        options: {
          rounds: 5,
          seconds: 10,
          bad: 2
        },
        content: [
          {
            q: "Santa pressed every button.\n\u5723\u8BDE\u8001\u4EBA\u6309\u4E86\u5168\u90E8\u697C\u5C42\u3002",
            options: [
              "Lift A\nA \u7535\u68AF",
              "Lift B\nB \u7535\u68AF",
              "Lift C\nC \u7535\u68AF",
              "Lift D\nD \u7535\u68AF"
            ]
          },
          {
            q: "One lift smells of durian.\n\u6709\u4E00\u90E8\u6709\u69B4\u83B2\u5473\u3002",
            options: [
              "Lift A\nA \u7535\u68AF",
              "Lift B\nB \u7535\u68AF",
              "Lift C\nC \u7535\u68AF",
              "Lift D\nD \u7535\u68AF"
            ]
          },
          {
            q: "A reindeer is inside one of them.\n\u6709\u4E00\u90E8\u91CC\u9762\u6709\u9A6F\u9E7F\u3002",
            options: [
              "Lift A\nA \u7535\u68AF",
              "Lift B\nB \u7535\u68AF",
              "Lift C\nC \u7535\u68AF",
              "Lift D\nD \u7535\u68AF"
            ]
          },
          {
            q: "The guard says 'should be OK'.\n\u4FDD\u5B89\u8BF4\u300C\u5E94\u8BE5\u53EF\u4EE5\u300D\u3002",
            options: [
              "Lift A\nA \u7535\u68AF",
              "Lift B\nB \u7535\u68AF",
              "Lift C\nC \u7535\u68AF",
              "Lift D\nD \u7535\u68AF"
            ]
          },
          {
            q: "Fifteen people run in at once.\n\u5341\u4E94\u4E2A\u4EBA\u4E00\u8D77\u51B2\u8FDB\u53BB\u3002",
            options: [
              "Lift A\nA \u7535\u68AF",
              "Lift B\nB \u7535\u68AF",
              "Lift C\nC \u7535\u68AF",
              "Lift D\nD \u7535\u68AF"
            ]
          },
          {
            q: "The light is blinking.\n\u706F\u5728\u95EA\u3002",
            options: [
              "Lift A\nA \u7535\u68AF",
              "Lift B\nB \u7535\u68AF",
              "Lift C\nC \u7535\u68AF",
              "Lift D\nD \u7535\u68AF"
            ]
          },
          {
            q: "Someone taped a paper sign on it.\n\u6709\u4EBA\u8D34\u4E86\u4E00\u5F20\u7EB8\u3002",
            options: [
              "Lift A\nA \u7535\u68AF",
              "Lift B\nB \u7535\u68AF",
              "Lift C\nC \u7535\u68AF",
              "Lift D\nD \u7535\u68AF"
            ]
          },
          {
            q: "You hear carol music, very slow.\n\u4F60\u542C\u5230\u5F88\u6162\u7684\u5723\u8BDE\u6B4C\u3002",
            options: [
              "Lift A\nA \u7535\u68AF",
              "Lift B\nB \u7535\u68AF",
              "Lift C\nC \u7535\u68AF",
              "Lift D\nD \u7535\u68AF"
            ]
          },
          {
            q: "The door closes on Uncle's belly.\n\u95E8\u5939\u5230\u5B89\u54E5\u7684\u809A\u5B50\u3002",
            options: [
              "Lift A\nA \u7535\u68AF",
              "Lift B\nB \u7535\u68AF",
              "Lift C\nC \u7535\u68AF",
              "Lift D\nD \u7535\u68AF"
            ]
          },
          {
            q: "Last floor. Good luck.\n\u6700\u540E\u4E00\u5C42\uFF0C\u795D\u4F60\u597D\u8FD0\u3002",
            options: [
              "Lift A\nA \u7535\u68AF",
              "Lift B\nB \u7535\u68AF",
              "Lift C\nC \u7535\u68AF",
              "Lift D\nD \u7535\u68AF"
            ]
          }
        ],
        minutes: 2,
        ready: true
      },
      {
        id: "grab-cancel",
        cat: "luck",
        name: "Rudolph Ride Cancelled",
        nameZh: "\u9E7F\u8F66\u53D6\u6D88\u4E86",
        type: "spot",
        icon: "\u{1F6FA}",
        tagline: "Your driver is 2 minutes away, forever",
        taglineZh: "\u53F8\u673A\u8FD8\u6709\u4E24\u5206\u949F\u5230\uFF0C\u6C38\u8FDC\u4E24\u5206\u949F",
        rules: [
          "Book one of four rides home",
          "One driver will cancel on you",
          "Get home to score"
        ],
        rulesZh: [
          "\u9009\u4E00\u8F86\u8F66\u56DE\u5BB6",
          "\u6709\u4E00\u4F4D\u53F8\u673A\u4F1A\u53D6\u6D88",
          "\u56DE\u5F97\u4E86\u5BB6\u5C31\u5F97\u5206"
        ],
        minPlayers: 2,
        tags: [
          "easy",
          "funny",
          "calm",
          "luck",
          "seated",
          "local",
          "animals"
        ],
        options: {
          rounds: 5,
          seconds: 10,
          bad: 1
        },
        content: [
          {
            q: "It is raining.\n\u4E0B\u96E8\u4E86\u3002",
            options: [
              "Rudolph Car\n\u9E7F\u8F66",
              "Santa Sleigh\n\u96EA\u6A47",
              "Snowman Bike\n\u96EA\u4EBA\u6469\u6258",
              "Elf Bus\n\u7CBE\u7075\u5DF4\u58EB"
            ]
          },
          {
            q: "It is midnight on Christmas Eve.\n\u5E73\u5B89\u591C\u5341\u4E8C\u70B9\u3002",
            options: [
              "Rudolph Car\n\u9E7F\u8F66",
              "Santa Sleigh\n\u96EA\u6A47",
              "Snowman Bike\n\u96EA\u4EBA\u6469\u6258",
              "Elf Bus\n\u7CBE\u7075\u5DF4\u58EB"
            ]
          },
          {
            q: "You are carrying ten presents.\n\u4F60\u62FF\u7740\u5341\u4EFD\u793C\u7269\u3002",
            options: [
              "Rudolph Car\n\u9E7F\u8F66",
              "Santa Sleigh\n\u96EA\u6A47",
              "Snowman Bike\n\u96EA\u4EBA\u6469\u6258",
              "Elf Bus\n\u7CBE\u7075\u5DF4\u58EB"
            ]
          },
          {
            q: "There is a big jam.\n\u5927\u585E\u8F66\u3002",
            options: [
              "Rudolph Car\n\u9E7F\u8F66",
              "Santa Sleigh\n\u96EA\u6A47",
              "Snowman Bike\n\u96EA\u4EBA\u6469\u6258",
              "Elf Bus\n\u7CBE\u7075\u5DF4\u58EB"
            ]
          },
          {
            q: "You typed the wrong address.\n\u4F60\u6253\u9519\u5730\u5740\u3002",
            options: [
              "Rudolph Car\n\u9E7F\u8F66",
              "Santa Sleigh\n\u96EA\u6A47",
              "Snowman Bike\n\u96EA\u4EBA\u6469\u6258",
              "Elf Bus\n\u7CBE\u7075\u5DF4\u58EB"
            ]
          },
          {
            q: "You have a durian with you.\n\u4F60\u5E26\u7740\u4E00\u7C92\u69B4\u83B2\u3002",
            options: [
              "Rudolph Car\n\u9E7F\u8F66",
              "Santa Sleigh\n\u96EA\u6A47",
              "Snowman Bike\n\u96EA\u4EBA\u6469\u6258",
              "Elf Bus\n\u7CBE\u7075\u5DF4\u58EB"
            ]
          },
          {
            q: "Everyone books at the same time.\n\u5927\u5BB6\u540C\u65F6\u53EB\u8F66\u3002",
            options: [
              "Rudolph Car\n\u9E7F\u8F66",
              "Santa Sleigh\n\u96EA\u6A47",
              "Snowman Bike\n\u96EA\u4EBA\u6469\u6258",
              "Elf Bus\n\u7CBE\u7075\u5DF4\u58EB"
            ]
          },
          {
            q: "Your phone has 2% battery.\n\u624B\u673A\u5269 2% \u7535\u3002",
            options: [
              "Rudolph Car\n\u9E7F\u8F66",
              "Santa Sleigh\n\u96EA\u6A47",
              "Snowman Bike\n\u96EA\u4EBA\u6469\u6258",
              "Elf Bus\n\u7CBE\u7075\u5DF4\u58EB"
            ]
          },
          {
            q: "Grandma wants to come too.\n\u963F\u5B37\u4E5F\u8981\u8DDF\u3002",
            options: [
              "Rudolph Car\n\u9E7F\u8F66",
              "Santa Sleigh\n\u96EA\u6A47",
              "Snowman Bike\n\u96EA\u4EBA\u6469\u6258",
              "Elf Bus\n\u7CBE\u7075\u5DF4\u58EB"
            ]
          },
          {
            q: "Last ride of the night.\n\u4ECA\u665A\u6700\u540E\u4E00\u8D9F\u3002",
            options: [
              "Rudolph Car\n\u9E7F\u8F66",
              "Santa Sleigh\n\u96EA\u6A47",
              "Snowman Bike\n\u96EA\u4EBA\u6469\u6258",
              "Elf Bus\n\u7CBE\u7075\u5DF4\u58EB"
            ]
          }
        ],
        minutes: 2,
        ready: true
      },
      {
        id: "newspaper-island",
        cat: "move",
        name: "Snowflake Island",
        nameZh: "\u96EA\u82B1\u5B64\u5C9B",
        type: "room",
        icon: "\u{1F4F0}",
        tagline: "The North Pole is melting",
        taglineZh: "\u5317\u6781\u5728\u878D\u5316",
        rules: [
          "Each team stands on one newspaper",
          "Fold it in half after every round",
          "Last team with no foot outside wins"
        ],
        rulesZh: [
          "\u6BCF\u961F\u7AD9\u5728\u4E00\u5F20\u62A5\u7EB8\u4E0A",
          "\u6BCF\u8F6E\u628A\u62A5\u7EB8\u5BF9\u6298",
          "\u6700\u540E\u6CA1\u8E29\u51FA\u53BB\u7684\u961F\u8D62"
        ],
        minPlayers: 6,
        tags: [
          "competitive",
          "crazy",
          "teams",
          "active"
        ],
        options: {
          rounds: 3,
          seconds: 40,
          judge: "host",
          needs: [
            "Newspapers\n\u62A5\u7EB8"
          ],
          performer: false
        },
        content: [],
        minutes: 4,
        ready: true
      },
      {
        id: "human-knot",
        cat: "move",
        name: "Tangled Christmas Lights",
        nameZh: "\u89E3\u5F00\u5723\u8BDE\u706F",
        type: "room",
        icon: "\u{1F517}",
        tagline: "Like the lights in your storeroom",
        taglineZh: "\u5C31\u50CF\u50A8\u85CF\u5BA4\u91CC\u90A3\u56E2\u706F",
        rules: [
          "Stand in a circle, grab two hands",
          "Untangle without letting go",
          "First team to make a circle wins"
        ],
        rulesZh: [
          "\u56F4\u6210\u5708\uFF0C\u6293\u4E24\u53EA\u4E0D\u540C\u7684\u624B",
          "\u4E0D\u653E\u624B\u89E3\u5F00",
          "\u5148\u53D8\u56DE\u5706\u5708\u7684\u961F\u8D62"
        ],
        minPlayers: 8,
        tags: [
          "crazy",
          "teams",
          "active"
        ],
        options: {
          rounds: 1,
          seconds: 120,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        minutes: 3,
        ready: true
      },
      {
        id: "musical-cushions",
        cat: "move",
        name: "Musical Snow Cushions",
        nameZh: "\u62A2\u96EA\u82B1\u5750\u57AB",
        type: "room",
        icon: "\u{1FA91}",
        tagline: "Fifteen bottoms, fourteen cushions",
        taglineZh: "\u5341\u4E94\u4E2A\u5C41\u80A1\uFF0C\u5341\u56DB\u4E2A\u5750\u57AB",
        rules: [
          "Walk around while music plays",
          "Music stops: sit on a cushion",
          "No cushion, you are out"
        ],
        rulesZh: [
          "\u97F3\u4E50\u54CD\u65F6\u7ED5\u7740\u8D70",
          "\u97F3\u4E50\u505C\u5C31\u62A2\u5750\u57AB",
          "\u6CA1\u62A2\u5230\u5C31\u51FA\u5C40"
        ],
        minPlayers: 5,
        tags: [
          "competitive",
          "easy",
          "active",
          "childhood",
          "shows"
        ],
        options: {
          rounds: 1,
          seconds: 60,
          judge: "host",
          needs: [
            "Cushions, one fewer than players\n\u5750\u57AB\uFF0C\u6BD4\u4EBA\u6570\u5C11\u4E00\u4E2A",
            "Music\n\u97F3\u4E50"
          ],
          performer: false
        },
        content: [],
        minutes: 2,
        ready: true
      },
      {
        id: "wooden-man",
        cat: "move",
        name: "Santa's 123 Wooden Man",
        nameZh: "\u5723\u8BDE\u8001\u4EBA123\u6728\u5934\u4EBA",
        type: "room",
        icon: "\u{1F5FF}",
        tagline: "Move and you go back to the North Pole",
        taglineZh: "\u52A8\u4E86\u5C31\u56DE\u5317\u6781",
        rules: [
          "Santa faces the wall and calls 123",
          "Run while he calls, freeze when he turns",
          "First to touch Santa wins"
        ],
        rulesZh: [
          "\u5723\u8BDE\u8001\u4EBA\u9762\u5411\u5899\u558A123",
          "\u4ED6\u558A\u65F6\u8DD1\uFF0C\u8F6C\u5934\u5C31\u505C",
          "\u5148\u78B0\u5230\u5723\u8BDE\u8001\u4EBA\u7684\u8D62"
        ],
        minPlayers: 4,
        tags: [
          "easy",
          "active",
          "childhood",
          "local"
        ],
        options: {
          rounds: 2,
          seconds: 90,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        minutes: 4,
        ready: true
      },
      {
        id: "eagle-and-chicks",
        cat: "move",
        name: "Hungry Eagle and Reindeer",
        nameZh: "\u8001\u9E70\u6293\u5C0F\u9E7F",
        type: "room",
        icon: "\u{1F985}",
        tagline: "Primary school recess, but older knees",
        taglineZh: "\u5C0F\u5B66\u4E0B\u8BFE\u65F6\u95F4\uFF0C\u4F46\u819D\u76D6\u8001\u4E86",
        rules: [
          "One eagle, one mother deer, a line behind",
          "Eagle tries to tag the last deer",
          "Survive the timer and the deer win"
        ],
        rulesZh: [
          "\u4E00\u53EA\u8001\u9E70\uFF0C\u4E00\u53EA\u9E7F\u5988\u5988\uFF0C\u540E\u9762\u6392\u4E00\u6761",
          "\u8001\u9E70\u8981\u6293\u6700\u540E\u4E00\u53EA",
          "\u6491\u5230\u65F6\u95F4\u5230\u5C31\u662F\u5C0F\u9E7F\u8D62"
        ],
        minPlayers: 6,
        tags: [
          "crazy",
          "teams",
          "active",
          "childhood",
          "animals"
        ],
        options: {
          rounds: 2,
          seconds: 45,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        note: "Play it in an open space, and keep it gentle.",
        minutes: 3,
        ready: true
      },
      {
        id: "back-balloon",
        cat: "move",
        name: "Snowball Between Us",
        nameZh: "\u80CC\u9760\u80CC\u8FD0\u96EA\u7403",
        type: "room",
        icon: "\u{1F388}",
        tagline: "Closer. Closer. Not that close.",
        taglineZh: "\u8FD1\u4E00\u70B9\uFF0C\u518D\u8FD1\u4E00\u70B9",
        rules: [
          "In pairs, balloon between your backs",
          "Walk to the line and back, no hands",
          "First pair home wins"
        ],
        rulesZh: [
          "\u4E24\u4EBA\u4E00\u7EC4\uFF0C\u80CC\u5939\u6C14\u7403",
          "\u8D70\u5230\u7EBF\u518D\u56DE\u6765\uFF0C\u4E0D\u80FD\u7528\u624B",
          "\u5148\u56DE\u6765\u7684\u4E00\u7EC4\u8D62"
        ],
        minPlayers: 4,
        tags: [
          "funny",
          "teams",
          "active"
        ],
        options: {
          rounds: 2,
          seconds: 60,
          judge: "host",
          needs: [
            "Balloons\n\u6C14\u7403"
          ],
          performer: false
        },
        content: [],
        minutes: 3,
        ready: true
      },
      {
        id: "balloon-stomp",
        cat: "move",
        name: "Pop the Bauble",
        nameZh: "\u8E29\u7206\u5723\u8BDE\u7403",
        type: "room",
        icon: "\u{1F4A5}",
        tagline: "Protect your ankle balloon",
        taglineZh: "\u4FDD\u62A4\u811A\u4E0A\u7684\u6C14\u7403",
        rules: [
          "Tie a balloon to your ankle",
          "Pop others, protect yours",
          "Last balloon alive wins"
        ],
        rulesZh: [
          "\u628A\u6C14\u7403\u7ED1\u5728\u811A\u8E1D",
          "\u8E29\u7206\u522B\u4EBA\u7684\uFF0C\u4FDD\u62A4\u81EA\u5DF1\u7684",
          "\u6700\u540E\u8FD8\u6709\u6C14\u7403\u7684\u8D62"
        ],
        minPlayers: 4,
        tags: [
          "competitive",
          "crazy",
          "active"
        ],
        options: {
          rounds: 1,
          seconds: 60,
          judge: "host",
          needs: [
            "Balloons\n\u6C14\u7403",
            "String\n\u7EF3\u5B50"
          ],
          performer: false
        },
        content: [],
        note: "Shoes off, and older players can be judges.",
        minutes: 2,
        ready: true
      },
      {
        id: "tinsel-limbo",
        cat: "move",
        name: "Tinsel Limbo",
        nameZh: "\u5F69\u5E26\u6797\u6CE2\u821E",
        type: "room",
        icon: "\u{1F38A}",
        tagline: "Your back will complain tomorrow",
        taglineZh: "\u660E\u5929\u8170\u4F1A\u75DB",
        rules: [
          "Two people hold a string of tinsel",
          "Lean back and walk under it",
          "It gets lower; last one through wins"
        ],
        rulesZh: [
          "\u4E24\u4EBA\u62C9\u7740\u4E00\u6761\u5F69\u5E26",
          "\u5F80\u540E\u4EF0\u8D70\u8FC7\u53BB",
          "\u8D8A\u6765\u8D8A\u4F4E\uFF0C\u6700\u540E\u8FC7\u5F97\u4E86\u7684\u8D62"
        ],
        minPlayers: 4,
        tags: [
          "crazy",
          "funny",
          "active"
        ],
        options: {
          rounds: 1,
          seconds: 120,
          judge: "host",
          needs: [
            "Tinsel or string\n\u5F69\u5E26\u6216\u7EF3\u5B50"
          ],
          performer: false
        },
        content: [],
        minutes: 3,
        ready: true
      },
      {
        id: "santa-dress-relay",
        cat: "move",
        name: "Dress the Santa Relay",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u6362\u88C5\u63A5\u529B",
        type: "room",
        icon: "\u{1F9E5}",
        tagline: "One suit, whole team, very sweaty",
        taglineZh: "\u4E00\u5957\u8863\u670D\uFF0C\u5168\u961F\u8F6E\u6D41\u7A7F",
        rules: [
          "Run, put on the hat and big shirt",
          "Run back and pass them on",
          "First team finished wins"
        ],
        rulesZh: [
          "\u8DD1\u8FC7\u53BB\u7A7F\u4E0A\u5E3D\u5B50\u548C\u5927\u8863",
          "\u8DD1\u56DE\u6765\u8131\u7ED9\u4E0B\u4E00\u4E2A",
          "\u5148\u5B8C\u6210\u7684\u961F\u8D62"
        ],
        minPlayers: 6,
        tags: [
          "competitive",
          "crazy",
          "teams",
          "active"
        ],
        options: {
          rounds: 1,
          seconds: 120,
          judge: "host",
          needs: [
            "2 hats\n2 \u9876\u5E3D\u5B50",
            "2 big shirts\n2 \u4EF6\u5927\u8863\u670D"
          ],
          performer: false
        },
        content: [],
        minutes: 3,
        ready: true
      },
      {
        id: "silent-birthday-line",
        cat: "move",
        name: "Silent Snow Line",
        nameZh: "\u9759\u9759\u6392\u751F\u65E5",
        type: "room",
        icon: "\u{1F92B}",
        tagline: "Silent night, really silent",
        taglineZh: "\u5E73\u5B89\u591C\uFF0C\u771F\u7684\u8981\u5B89\u9759",
        rules: [
          "Line up by birthday, January to December",
          "No talking, only hand signs",
          "First team in the right order wins"
        ],
        rulesZh: [
          "\u6309\u751F\u65E5\u6708\u4EFD\u6392\u961F",
          "\u4E0D\u80FD\u8BF4\u8BDD\uFF0C\u53EA\u80FD\u6BD4\u624B\u52BF",
          "\u5148\u6392\u5BF9\u7684\u961F\u8D62"
        ],
        minPlayers: 6,
        tags: [
          "easy",
          "teams",
          "active"
        ],
        options: {
          rounds: 1,
          seconds: 90,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        minutes: 2,
        ready: true
      },
      {
        id: "capteh",
        cat: "skill",
        name: "Santa Kicks Capteh",
        nameZh: "\u5723\u8BDE\u8E22\u6BFD\u5B50",
        type: "room",
        icon: "\u{1F9B6}",
        tagline: "Uncle was the school champion",
        taglineZh: "\u5B89\u54E5\u4EE5\u524D\u662F\u6821\u961F",
        rules: [
          "Kick the capteh and count",
          "Hands are not allowed",
          "Most kicks in a row wins"
        ],
        rulesZh: [
          "\u8E22\u6BFD\u5B50\u5E76\u6570\u6570",
          "\u4E0D\u80FD\u7528\u624B",
          "\u8FDE\u7EED\u8E22\u6700\u591A\u7684\u8D62"
        ],
        minPlayers: 2,
        tags: [
          "competitive",
          "active",
          "family",
          "childhood",
          "local"
        ],
        options: {
          rounds: 2,
          seconds: 45,
          judge: "host",
          needs: [
            "A capteh, or a small bean bag\n\u6BFD\u5B50\u6216\u5C0F\u6C99\u5305"
          ],
          performer: false
        },
        content: [],
        minutes: 3,
        ready: true
      },
      {
        id: "taste-test",
        cat: "skill",
        name: "Blindfold Kopitiam Taste Test",
        nameZh: "\u8499\u773C\u8BD5\u5473",
        type: "room",
        icon: "\u{1F60B}",
        tagline: "Is this cola or kicap? Trust nobody.",
        taglineZh: "\u8FD9\u662F\u53EF\u4E50\u8FD8\u662F\u9171\u6CB9\uFF1F",
        rules: [
          "Close your eyes and taste a little",
          "Say what it is",
          "Most right answers wins"
        ],
        rulesZh: [
          "\u95ED\u4E0A\u773C\u8BD5\u4E00\u5C0F\u53E3",
          "\u8BF4\u51FA\u662F\u4EC0\u4E48",
          "\u731C\u5BF9\u6700\u591A\u7684\u8D62"
        ],
        minPlayers: 3,
        tags: [
          "funny",
          "seated",
          "food",
          "local"
        ],
        options: {
          rounds: 1,
          seconds: 120,
          judge: "host",
          needs: [
            "5 snacks or drinks\n5 \u79CD\u96F6\u98DF\u6216\u996E\u6599",
            "Spoons\n\u6C64\u5319"
          ],
          performer: false
        },
        content: [],
        note: "Ask about allergies first.",
        minutes: 3,
        ready: true
      },
      {
        id: "whats-missing",
        cat: "skill",
        name: "What Did Santa Take?",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u62FF\u8D70\u4E86\u4EC0\u4E48",
        type: "room",
        icon: "\u{1F9FA}",
        tagline: "He gives, he also takes",
        taglineZh: "\u4ED6\u4F1A\u9001\uFF0C\u4E5F\u4F1A\u62FF",
        rules: [
          "Look at 12 things for 30 seconds",
          "Close eyes; the host takes one away",
          "First to shout what is missing wins"
        ],
        rulesZh: [
          "\u770B\u5341\u4E8C\u6837\u4E1C\u897F\u4E09\u5341\u79D2",
          "\u95ED\u773C\uFF0C\u4E3B\u6301\u4EBA\u62FF\u8D70\u4E00\u6837",
          "\u5148\u558A\u51FA\u5C11\u4E86\u4EC0\u4E48\u7684\u8D62"
        ],
        minPlayers: 2,
        tags: [
          "easy",
          "seated"
        ],
        options: {
          rounds: 3,
          seconds: 45,
          judge: "host",
          needs: [
            "12 small things on a tray\n\u6258\u76D8\u4E0A 12 \u6837\u5C0F\u4E1C\u897F"
          ],
          performer: false
        },
        content: [],
        minutes: 4,
        ready: true
      },
      {
        id: "coin-in-cup",
        cat: "skill",
        name: "Coin in the Sinking Bauble",
        nameZh: "\u6C34\u4E2D\u6295\u5E01",
        type: "room",
        icon: "\u{1F4B0}",
        tagline: "Fairground skills, kitchen budget",
        taglineZh: "\u6E38\u4E50\u573A\u7684\u6280\u672F\uFF0C\u53A8\u623F\u7684\u9884\u7B97",
        rules: [
          "A small cup sits inside a bowl of water",
          "Drop coins from above",
          "Most coins inside the cup wins"
        ],
        rulesZh: [
          "\u5C0F\u676F\u5B50\u653E\u5728\u4E00\u7897\u6C34\u91CC",
          "\u4ECE\u4E0A\u9762\u653E\u786C\u5E01",
          "\u6295\u8FDB\u6700\u591A\u7684\u8D62"
        ],
        minPlayers: 2,
        tags: [
          "easy",
          "money"
        ],
        options: {
          rounds: 1,
          seconds: 60,
          judge: "host",
          needs: [
            "Bowl of water\n\u4E00\u7897\u6C34",
            "Small cup\n\u5C0F\u676F\u5B50",
            "Coins\n\u786C\u5E01"
          ],
          performer: false
        },
        content: [],
        minutes: 2,
        ready: true
      },
      {
        id: "orange-peel",
        cat: "skill",
        name: "Longest Orange Peel",
        nameZh: "\u6700\u957F\u7684\u67D1\u76AE",
        type: "room",
        icon: "\u{1F34A}",
        tagline: "Do not breathe",
        taglineZh: "\u4E0D\u8981\u547C\u5438",
        rules: [
          "Everyone gets one mandarin orange",
          "Peel it in one long piece",
          "Longest peel wins, then eat it"
        ],
        rulesZh: [
          "\u6BCF\u4EBA\u4E00\u7C92\u67D1",
          "\u5265\u6210\u4E00\u6761\u4E0D\u65AD\u7684\u76AE",
          "\u6700\u957F\u7684\u8D62\uFF0C\u7136\u540E\u5403\u6389"
        ],
        minPlayers: 2,
        tags: [
          "easy",
          "calm",
          "seated",
          "food"
        ],
        options: {
          rounds: 1,
          seconds: 90,
          judge: "host",
          needs: [
            "Mandarin oranges\n\u67D1"
          ],
          performer: false
        },
        content: [],
        minutes: 2,
        ready: true
      },
      {
        id: "orange-tower",
        cat: "skill",
        name: "Mandarin Snowman",
        nameZh: "\u53E0\u67D1\u96EA\u4EBA",
        type: "room",
        icon: "\u26C4",
        tagline: "Three oranges, zero balance",
        taglineZh: "\u4E09\u7C92\u67D1\uFF0C\u96F6\u5E73\u8861\u611F",
        rules: [
          "Stack oranges into a snowman",
          "It must stand for three seconds",
          "Tallest tower wins"
        ],
        rulesZh: [
          "\u628A\u67D1\u53E0\u6210\u96EA\u4EBA",
          "\u8981\u7AD9\u4E09\u79D2",
          "\u53E0\u6700\u9AD8\u7684\u8D62"
        ],
        minPlayers: 2,
        tags: [
          "competitive",
          "easy",
          "seated",
          "food"
        ],
        options: {
          rounds: 1,
          seconds: 60,
          judge: "host",
          needs: [
            "Mandarin oranges\n\u67D1"
          ],
          performer: false
        },
        content: [],
        minutes: 2,
        ready: true
      },
      {
        id: "spoon-egg-race",
        cat: "move",
        name: "Rudolph's Nose on a Spoon",
        nameZh: "\u6C64\u5319\u8FD0\u7EA2\u9F3B\u5B50",
        type: "room",
        icon: "\u{1F944}",
        tagline: "Do not drop his nose",
        taglineZh: "\u522B\u6389\u4E86\u4ED6\u7684\u9F3B\u5B50",
        rules: [
          "Balance a ping pong ball on a spoon",
          "Walk to the line and back",
          "Drop it and start again; fastest wins"
        ],
        rulesZh: [
          "\u6C64\u5319\u4E0A\u653E\u4E52\u4E53\u7403",
          "\u8D70\u5230\u7EBF\u518D\u56DE\u6765",
          "\u6389\u4E86\u91CD\u6765\uFF0C\u6700\u5FEB\u7684\u8D62"
        ],
        minPlayers: 3,
        tags: [
          "easy",
          "active",
          "food",
          "animals"
        ],
        options: {
          rounds: 2,
          seconds: 60,
          judge: "host",
          needs: [
            "Spoons\n\u6C64\u5319",
            "Ping pong balls\n\u4E52\u4E53\u7403"
          ],
          performer: false
        },
        content: [],
        minutes: 3,
        ready: true
      },
      {
        id: "tissue-bowling",
        cat: "skill",
        name: "Toilet Roll Snowman Bowling",
        nameZh: "\u5395\u7EB8\u96EA\u4EBA\u4FDD\u9F84",
        type: "room",
        icon: "\u{1F3B3}",
        tagline: "Panic-buying was useful after all",
        taglineZh: "\u539F\u6765\u56E4\u5395\u7EB8\u6709\u7528",
        rules: [
          "Stack six toilet rolls",
          "Roll an orange to knock them down",
          "Most rolls down in two tries wins"
        ],
        rulesZh: [
          "\u53E0\u516D\u5377\u5395\u7EB8",
          "\u6EDA\u4E00\u7C92\u67D1\u53BB\u649E",
          "\u4E24\u6B21\u649E\u5012\u6700\u591A\u7684\u8D62"
        ],
        minPlayers: 2,
        tags: [
          "easy",
          "funny"
        ],
        options: {
          rounds: 1,
          seconds: 90,
          judge: "host",
          needs: [
            "6 toilet rolls\n6 \u5377\u5395\u7EB8",
            "An orange or ball\n\u67D1\u6216\u7403"
          ],
          performer: false
        },
        content: [],
        minutes: 2,
        ready: true
      },
      {
        id: "say-it-with-feeling",
        cat: "act",
        name: "Say 'Merry Christmas' Like\u2026",
        nameZh: "\u7528\u8FD9\u79CD\u8BED\u6C14\u8BF4\u5723\u8BDE\u5FEB\u4E50",
        type: "room",
        icon: "\u{1F3AC}",
        tagline: "Two words, a hundred feelings",
        taglineZh: "\u4E00\u53E5\u8BDD\uFF0C\u4E00\u767E\u79CD\u611F\u60C5",
        rules: [
          "The performer gets a secret mood",
          "Say only 'Merry Christmas, \u5723\u8BDE\u5FEB\u4E50'",
          "First to shout the mood scores"
        ],
        rulesZh: [
          "\u8868\u6F14\u8005\u62FF\u5230\u79D8\u5BC6\u60C5\u7EEA",
          "\u53EA\u80FD\u8BF4\u5723\u8BDE\u5FEB\u4E50",
          "\u5148\u558A\u5BF9\u60C5\u7EEA\u7684\u5F97\u5206"
        ],
        minPlayers: 4,
        tags: [
          "easy",
          "funny"
        ],
        options: {
          rounds: 5,
          seconds: 40,
          judge: "host",
          needs: [],
          performer: true
        },
        content: [
          "You need the toilet\n\u4F60\u6025\u7740\u4E0A\u5395\u6240",
          "You just won RM1,000,000\n\u4F60\u521A\u4E2D\u4E00\u767E\u4E07",
          "You are a robot\n\u4F60\u662F\u673A\u5668\u4EBA",
          "You are flirting\n\u4F60\u5728\u64A9\u4EBA",
          "You are very sleepy\n\u4F60\u5F88\u56F0",
          "You are an angry teacher\n\u4F60\u662F\u751F\u6C14\u7684\u8001\u5E08",
          "You are a ghost\n\u4F60\u662F\u9B3C",
          "You are selling fish\n\u4F60\u5728\u5356\u9C7C",
          "You just broke up\n\u4F60\u521A\u5931\u604B",
          "You are a news reader\n\u4F60\u662F\u65B0\u95FB\u4E3B\u64AD",
          "Your mouth is burning\n\u4F60\u5634\u5DF4\u5F88\u8FA3",
          "You are telling a secret\n\u4F60\u5728\u8BB2\u79D8\u5BC6"
        ],
        minutes: 6,
        ready: true
      },
      {
        id: "reverse-charades",
        cat: "act",
        name: "Whole Village Charades",
        nameZh: "\u5168\u6751\u6BD4\u624B\u753B\u811A",
        type: "room",
        icon: "\u{1F64C}",
        tagline: "Fifteen actors, one confused guesser",
        taglineZh: "\u5341\u4E94\u4E2A\u6F14\u5458\uFF0C\u4E00\u4E2A\u731C\u7684\u4EBA",
        rules: [
          "One person turns away from the TV",
          "Everyone else acts it out together",
          "Guess as many as you can"
        ],
        rulesZh: [
          "\u4E00\u4E2A\u4EBA\u80CC\u5BF9\u7535\u89C6",
          "\u5176\u4ED6\u4EBA\u4E00\u8D77\u6F14\u51FA\u6765",
          "\u731C\u8D8A\u591A\u8D8A\u597D"
        ],
        minPlayers: 5,
        tags: [
          "crazy",
          "funny",
          "teams"
        ],
        options: {
          rounds: 3,
          seconds: 60,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        note: "The host picks the words, for example Santa stuck in a chimney, lion dance, traffic jam, making roti canai, washing a dog.",
        minutes: 4,
        ready: true
      },
      {
        id: "mirror-mirror",
        cat: "act",
        name: "Santa's Mirror",
        nameZh: "\u5723\u8BDE\u9B54\u955C",
        type: "room",
        icon: "\u{1F46F}",
        tagline: "Copy me, but do not laugh",
        taglineZh: "\u5B66\u6211\uFF0C\u4F46\u4E0D\u51C6\u7B11",
        rules: [
          "In pairs, one is the mirror",
          "Copy every move at the same time",
          "Everyone votes for the best pair"
        ],
        rulesZh: [
          "\u4E24\u4EBA\u4E00\u7EC4\uFF0C\u4E00\u4E2A\u5F53\u955C\u5B50",
          "\u540C\u65F6\u6A21\u4EFF\u6BCF\u4E2A\u52A8\u4F5C",
          "\u5927\u5BB6\u6295\u7968\u9009\u6700\u50CF\u7684"
        ],
        minPlayers: 4,
        tags: [
          "easy",
          "funny"
        ],
        options: {
          rounds: 1,
          seconds: 45,
          judge: "vote",
          needs: [],
          performer: false
        },
        content: [],
        minutes: 2,
        ready: true
      },
      {
        id: "family-photo",
        cat: "act",
        name: "Disaster Family Photo",
        nameZh: "\u707E\u96BE\u5168\u5BB6\u798F",
        type: "room",
        icon: "\u{1F4F8}",
        tagline: "One of you blinked. Again.",
        taglineZh: "\u53C8\u6709\u4EBA\u7728\u773C",
        rules: [
          "The host shouts a theme",
          "Teams freeze in a pose by three",
          "Funniest photo wins"
        ],
        rulesZh: [
          "\u4E3B\u6301\u4EBA\u558A\u4E00\u4E2A\u4E3B\u9898",
          "\u6570\u5230\u4E09\u6446\u597D\u59FF\u52BF",
          "\u6700\u597D\u7B11\u7684\u7167\u7247\u8D62"
        ],
        minPlayers: 6,
        tags: [
          "funny",
          "teams",
          "family"
        ],
        options: {
          rounds: 4,
          seconds: 40,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        note: "Themes to shout: someone farted, lift stuck, bride ran away, Santa broke the roof, last piece of chicken, ghost behind us.",
        minutes: 4,
        ready: true
      },
      {
        id: "tv-commercial",
        cat: "act",
        name: "Sell It in 30 Seconds",
        nameZh: "\u4E09\u5341\u79D2\u5E7F\u544A",
        type: "room",
        icon: "\u{1F4E2}",
        tagline: "Buy one, free one reindeer",
        taglineZh: "\u4E70\u4E00\u9001\u4E00\u53EA\u9A6F\u9E7F",
        rules: [
          "Grab any object in the room",
          "Sell it as the perfect Christmas gift",
          "Everyone votes for the best seller"
        ],
        rulesZh: [
          "\u62FF\u623F\u95F4\u91CC\u4EFB\u4F55\u4E1C\u897F",
          "\u628A\u5B83\u5F53\u6700\u68D2\u7684\u5723\u8BDE\u793C\u7269\u63A8\u9500",
          "\u5927\u5BB6\u6295\u7968\u9009\u6700\u4F1A\u5356\u7684"
        ],
        minPlayers: 3,
        tags: [
          "crazy",
          "funny",
          "shows",
          "animals"
        ],
        options: {
          rounds: 1,
          seconds: 90,
          judge: "vote",
          needs: [],
          performer: false
        },
        content: [],
        minutes: 2,
        ready: true
      },
      {
        id: "slow-motion",
        cat: "act",
        name: "Slow Motion Drama",
        nameZh: "\u6162\u52A8\u4F5C\u5927\u7247",
        type: "room",
        icon: "\u{1F40C}",
        tagline: "Fighting over chicken, in 0.5x speed",
        taglineZh: "\u62A2\u9E21\u817F\uFF0C\u6162\u52A8\u4F5C\u64AD\u653E",
        rules: [
          "Two people act a fight over food",
          "Everything in slow motion, with faces",
          "Everyone votes for the best actor"
        ],
        rulesZh: [
          "\u4E24\u4E2A\u4EBA\u6F14\u62A2\u98DF\u7269",
          "\u5168\u90E8\u6162\u52A8\u4F5C\u52A0\u8868\u60C5",
          "\u5927\u5BB6\u6295\u7968\u9009\u5F71\u5E1D"
        ],
        minPlayers: 4,
        tags: [
          "crazy",
          "funny",
          "food",
          "childhood",
          "shows",
          "animals"
        ],
        options: {
          rounds: 1,
          seconds: 45,
          judge: "vote",
          needs: [],
          performer: false
        },
        content: [],
        minutes: 2,
        ready: true
      },
      {
        id: "gibberish-news",
        cat: "act",
        name: "North Pole News",
        nameZh: "\u5317\u6781\u65B0\u95FB\u53F0",
        type: "room",
        icon: "\u{1F399}\uFE0F",
        tagline: "The translator is making it up",
        taglineZh: "\u7FFB\u8BD1\u5458\u5728\u4E71\u8BB2",
        rules: [
          "One reads news in a made-up language",
          "One translates it, very seriously",
          "Everyone votes for the best"
        ],
        rulesZh: [
          "\u4E00\u4EBA\u7528\u5916\u661F\u8BED\u62A5\u65B0\u95FB",
          "\u53E6\u4E00\u4EBA\u5F88\u8BA4\u771F\u5730\u7FFB\u8BD1",
          "\u5927\u5BB6\u6295\u7968\u9009\u6700\u597D\u7B11\u7684"
        ],
        minPlayers: 4,
        tags: [
          "crazy",
          "funny"
        ],
        options: {
          rounds: 1,
          seconds: 60,
          judge: "vote",
          needs: [],
          performer: false
        },
        content: [],
        minutes: 2,
        ready: true
      },
      {
        id: "lip-sync",
        cat: "music",
        name: "Lip Sync Santa",
        nameZh: "\u5723\u8BDE\u5BF9\u5634\u738B",
        type: "room",
        icon: "\u{1F444}",
        tagline: "No voice needed, only drama",
        taglineZh: "\u4E0D\u7528\u58F0\u97F3\uFF0C\u53EA\u8981\u620F",
        rules: [
          "Pick a song and play it loud",
          "Perform it with no real singing",
          "Everyone votes for the best star"
        ],
        rulesZh: [
          "\u9009\u4E00\u9996\u6B4C\u5927\u58F0\u64AD",
          "\u53EA\u5BF9\u5634\u8868\u6F14",
          "\u5927\u5BB6\u6295\u7968\u9009\u5DE8\u661F"
        ],
        minPlayers: 3,
        tags: [
          "crazy",
          "funny",
          "music",
          "shows"
        ],
        options: {
          rounds: 1,
          seconds: 75,
          judge: "vote",
          needs: [
            "Music\n\u97F3\u4E50"
          ],
          performer: false
        },
        content: [],
        minutes: 2,
        ready: true
      },
      {
        id: "kitchen-band",
        cat: "music",
        name: "Kitchen Jingle Band",
        nameZh: "\u53A8\u623F\u4E50\u961F",
        type: "room",
        icon: "\u{1F941}",
        tagline: "Sorry, neighbours",
        taglineZh: "\u90BB\u5C45\u5BF9\u4E0D\u8D77",
        rules: [
          "Teams grab things from the kitchen",
          "Play one song on them",
          "Everyone votes for the best band"
        ],
        rulesZh: [
          "\u6BCF\u961F\u62FF\u53A8\u623F\u7528\u5177",
          "\u5408\u594F\u4E00\u9996\u6B4C",
          "\u5927\u5BB6\u6295\u7968\u9009\u6700\u4F73\u4E50\u961F"
        ],
        minPlayers: 6,
        tags: [
          "crazy",
          "teams",
          "music"
        ],
        options: {
          rounds: 1,
          seconds: 90,
          judge: "vote",
          needs: [
            "Pots, spoons, bottles\n\u9505\u3001\u6C64\u5319\u3001\u74F6\u5B50"
          ],
          performer: false
        },
        content: [],
        minutes: 2,
        ready: true
      },
      {
        id: "sing-one-word",
        cat: "music",
        name: "Sing a Song With This Word",
        nameZh: "\u5531\u51FA\u6709\u8FD9\u4E2A\u5B57\u7684\u6B4C",
        type: "room",
        icon: "\u{1F3B6}",
        tagline: "Everyone knows one line only",
        taglineZh: "\u5927\u5BB6\u90FD\u53EA\u4F1A\u4E00\u53E5",
        rules: [
          "The host says a word, like \u7231 or snow",
          "Sing any line that has it",
          "Last person with a song wins"
        ],
        rulesZh: [
          "\u4E3B\u6301\u4EBA\u8BF4\u4E00\u4E2A\u5B57\uFF0C\u5982\u7231\u6216\u96EA",
          "\u5531\u51FA\u6709\u8FD9\u4E2A\u5B57\u7684\u6B4C\u8BCD",
          "\u6700\u540E\u8FD8\u5531\u5F97\u51FA\u7684\u8D62"
        ],
        minPlayers: 3,
        tags: [
          "competitive",
          "easy",
          "music",
          "seated",
          "shows"
        ],
        options: {
          rounds: 3,
          seconds: 60,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        note: "Words to use: \u7231, \u5FC3, \u4F60, \u96EA, \u591C, \u670B\u53CB, love, snow, baby, night.",
        minutes: 4,
        ready: true
      },
      {
        id: "wrong-style-carol",
        cat: "music",
        name: "Carol in the Wrong Style",
        nameZh: "\u5723\u8BDE\u6B4C\u8D70\u9519\u98CE\u683C",
        type: "room",
        icon: "\u{1F57A}",
        tagline: "Jingle Bells, but make it opera",
        taglineZh: "\u6B4C\u5267\u7248\u94C3\u513F\u54CD\u53EE\u5F53",
        rules: [
          "Pick a carol and a silly style",
          "Opera, rap, lullaby or old Hokkien song",
          "Everyone votes for the best"
        ],
        rulesZh: [
          "\u9009\u4E00\u9996\u5723\u8BDE\u6B4C\u548C\u602A\u98CE\u683C",
          "\u6B4C\u5267\u3001\u8BF4\u5531\u3001\u6447\u7BEE\u66F2\u3001\u798F\u5EFA\u8001\u6B4C",
          "\u5927\u5BB6\u6295\u7968\u9009\u6700\u597D\u7684"
        ],
        minPlayers: 3,
        tags: [
          "crazy",
          "funny",
          "music",
          "shows"
        ],
        options: {
          rounds: 1,
          seconds: 60,
          judge: "vote",
          needs: [],
          performer: false
        },
        content: [],
        minutes: 2,
        ready: true
      },
      {
        id: "pasar-malam-chain",
        cat: "talk",
        name: "Santa Went to Pasar Malam",
        nameZh: "\u5723\u8BDE\u8001\u4EBA\u901B\u591C\u5E02",
        type: "room",
        icon: "\u{1F6D2}",
        tagline: "He bought satay, socks, and a fish",
        taglineZh: "\u4ED6\u4E70\u4E86\u6C99\u7239\u3001\u889C\u5B50\u548C\u4E00\u6761\u9C7C",
        rules: [
          "'Santa went to pasar malam and bought\u2026'",
          "Repeat the whole list, add one thing",
          "Forget something and you are out"
        ],
        rulesZh: [
          "\u300C\u5723\u8BDE\u8001\u4EBA\u53BB\u591C\u5E02\u4E70\u4E86\u2026\u2026\u300D",
          "\u91CD\u590D\u5168\u90E8\uFF0C\u518D\u52A0\u4E00\u6837",
          "\u5FD8\u8BB0\u5C31\u51FA\u5C40"
        ],
        minPlayers: 3,
        tags: [
          "easy",
          "talking",
          "seated",
          "food",
          "local"
        ],
        options: {
          rounds: 1,
          seconds: 120,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        minutes: 3,
        ready: true
      },
      {
        id: "one-word-story",
        cat: "talk",
        name: "One Word Christmas Story",
        nameZh: "\u4E00\u4EBA\u4E00\u8BCD\u8BB2\u6545\u4E8B",
        type: "room",
        icon: "\u{1F4D6}",
        tagline: "Once upon a time Santa ate Grandma's",
        taglineZh: "\u4ECE\u524D\u5723\u8BDE\u8001\u4EBA\u5403\u4E86\u963F\u5B37\u7684",
        rules: [
          "Tell a story, one word each",
          "Speak within three seconds",
          "Stop too long and you are out"
        ],
        rulesZh: [
          "\u6BCF\u4EBA\u4E00\u4E2A\u8BCD\u8BB2\u6545\u4E8B",
          "\u4E09\u79D2\u5185\u8981\u8BF4",
          "\u505C\u592A\u4E45\u5C31\u51FA\u5C40"
        ],
        minPlayers: 4,
        tags: [
          "easy",
          "funny",
          "talking",
          "seated",
          "family"
        ],
        options: {
          rounds: 1,
          seconds: 90,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        minutes: 2,
        ready: true
      },
      {
        id: "count-together",
        cat: "talk",
        name: "Count to 20 Together",
        nameZh: "\u4E00\u8D77\u6570\u5230\u4E8C\u5341",
        type: "room",
        icon: "\u{1F522}",
        tagline: "No plan. No leader. No hope.",
        taglineZh: "\u6CA1\u8BA1\u5212\uFF0C\u6CA1\u961F\u957F\uFF0C\u6CA1\u5E0C\u671B",
        rules: [
          "Count from 1 to 20 as a group",
          "Anyone says the next number",
          "Two speak at once? Start again"
        ],
        rulesZh: [
          "\u5168\u4F53\u4ECE\u4E00\u6570\u5230\u4E8C\u5341",
          "\u8C01\u90FD\u53EF\u4EE5\u8BF4\u4E0B\u4E00\u4E2A",
          "\u4E24\u4EBA\u540C\u65F6\u8BF4\u5C31\u91CD\u6765"
        ],
        minPlayers: 5,
        tags: [
          "easy",
          "teams",
          "calm",
          "talking",
          "seated"
        ],
        options: {
          rounds: 1,
          seconds: 120,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        note: "Everyone wins together if the group reaches 20, so pick everybody.",
        minutes: 3,
        ready: true
      },
      {
        id: "finger-thumbs",
        cat: "talk",
        name: "Thumbs Up, Santa!",
        nameZh: "\u731C\u62C7\u6307",
        type: "room",
        icon: "\u{1F44D}",
        tagline: "Two, four, thumbs, go!",
        taglineZh: "\u4E8C\u3001\u56DB\u3001\u8D77\uFF01",
        rules: [
          "Fists together; one person calls a number",
          "Everyone lifts 0, 1 or 2 thumbs",
          "Call the exact total to win"
        ],
        rulesZh: [
          "\u62F3\u5934\u9760\u4E00\u8D77\uFF0C\u4E00\u4EBA\u558A\u6570\u5B57",
          "\u6BCF\u4EBA\u62AC\u96F6\u3001\u4E00\u6216\u4E8C\u4E2A\u62C7\u6307",
          "\u558A\u4E2D\u603B\u6570\u5C31\u8D62"
        ],
        minPlayers: 3,
        tags: [
          "competitive",
          "easy",
          "talking",
          "seated",
          "local"
        ],
        options: {
          rounds: 2,
          seconds: 60,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        minutes: 3,
        ready: true
      },
      {
        id: "rap-battle",
        cat: "talk",
        name: "Santa Rap Battle",
        nameZh: "\u5723\u8BDE\u9976\u820C\u5927\u6218",
        type: "room",
        icon: "\u{1F3A4}",
        tagline: "Yo yo, I came down your chimney",
        taglineZh: "\u54DF\u54DF\uFF0C\u6211\u4ECE\u70DF\u56F1\u6765",
        rules: [
          "Two rappers, thirty seconds each",
          "English, \u4E2D\u6587 or both, about Christmas",
          "Everyone votes for the winner"
        ],
        rulesZh: [
          "\u4E24\u4E2A\u4EBA\uFF0C\u6BCF\u4EBA\u4E09\u5341\u79D2",
          "\u4E2D\u82F1\u6587\u90FD\u53EF\u4EE5\uFF0C\u8BB2\u5723\u8BDE",
          "\u5927\u5BB6\u6295\u7968\u9009\u8D62\u5BB6"
        ],
        minPlayers: 3,
        tags: [
          "crazy",
          "funny",
          "talking",
          "seated"
        ],
        options: {
          rounds: 1,
          seconds: 75,
          judge: "vote",
          needs: [],
          performer: false
        },
        content: [],
        minutes: 2,
        ready: true
      },
      {
        id: "sleepy-village",
        cat: "bluff",
        name: "Silent Night, Someone Is Naughty",
        nameZh: "\u5E73\u5B89\u591C\u8BF7\u95ED\u773C",
        type: "room",
        icon: "\u{1F319}",
        tagline: "Everyone close your eyes",
        taglineZh: "\u5929\u9ED1\u8BF7\u95ED\u773C",
        rules: [
          "The host secretly taps one naughty elf",
          "Elf winks at people to make them sleep",
          "Catch the winker to win"
        ],
        rulesZh: [
          "\u4E3B\u6301\u4EBA\u5077\u5077\u70B9\u4E00\u4E2A\u574F\u7CBE\u7075",
          "\u574F\u7CBE\u7075\u7728\u773C\u8BA9\u4EBA\u7761\u7740",
          "\u6293\u5230\u7728\u773C\u7684\u4EBA\u5C31\u8D62"
        ],
        minPlayers: 6,
        tags: [
          "competitive",
          "seated"
        ],
        options: {
          rounds: 2,
          seconds: 180,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        note: "Accuse wrongly and you fall asleep too. If nobody catches the elf, pick the elf as the winner.",
        minutes: 7,
        ready: true
      },
      {
        id: "three-changes",
        cat: "bluff",
        name: "Elf Detective",
        nameZh: "\u7CBE\u7075\u4FA6\u63A2",
        type: "room",
        icon: "\u{1F50D}",
        tagline: "You took off a sock. Suspicious.",
        taglineZh: "\u4F60\u8131\u4E86\u4E00\u53EA\u889C\u5B50\uFF0C\u53EF\u7591",
        rules: [
          "Two people face each other and look",
          "Turn around and change three things",
          "Spot all three first to win"
        ],
        rulesZh: [
          "\u4E24\u4EBA\u9762\u5BF9\u9762\u4ED4\u7EC6\u770B",
          "\u8F6C\u8EAB\u6539\u53D8\u4E09\u4E2A\u5730\u65B9",
          "\u5148\u627E\u51FA\u4E09\u5904\u7684\u8D62"
        ],
        minPlayers: 2,
        tags: [
          "competitive",
          "easy",
          "money"
        ],
        options: {
          rounds: 2,
          seconds: 60,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        minutes: 3,
        ready: true
      },
      {
        id: "which-hand",
        cat: "bluff",
        name: "Which Hand, Santa?",
        nameZh: "\u731C\u731C\u5728\u54EA\u53EA\u624B",
        type: "room",
        icon: "\u270A",
        tagline: "The oldest poker face in the family",
        taglineZh: "\u5168\u5BB6\u6700\u4F1A\u88C5\u7684\u8138",
        rules: [
          "Team A passes a coin under the table",
          "Hands up, fists closed on the table",
          "Team B finds the coin to win"
        ],
        rulesZh: [
          "\u7532\u961F\u5728\u684C\u4E0B\u4F20\u786C\u5E01",
          "\u5168\u90E8\u63E1\u62F3\u653E\u684C\u4E0A",
          "\u4E59\u961F\u627E\u5230\u786C\u5E01\u5C31\u8D62"
        ],
        minPlayers: 6,
        tags: [
          "easy",
          "teams",
          "seated",
          "family"
        ],
        options: {
          rounds: 4,
          seconds: 60,
          judge: "host",
          needs: [
            "A coin\n\u4E00\u679A\u786C\u5E01"
          ],
          performer: false
        },
        content: [],
        minutes: 6,
        ready: true
      },
      {
        id: "duel-measure-words",
        cat: "quiz",
        name: "Measure Word Duel",
        nameZh: "\u91CF\u8BCD\u5BF9\u51B3",
        type: "choice",
        icon: "\u{1F4CF}",
        tagline: "Santa said \u4E00\u4E2A for everything",
        taglineZh: "\u5723\u8BDE\u8001\u4EBA\u4EC0\u4E48\u90FD\u8BF4\u4E00\u4E2A",
        rules: [
          "A word is missing its measure word",
          "Tap the right one first",
          "Most points wins"
        ],
        rulesZh: [
          "\u51FA\u73B0\u5C11\u4E86\u91CF\u8BCD\u7684\u8BCD",
          "\u5148\u70B9\u5BF9\u7684\u90A3\u4E2A",
          "\u6700\u9AD8\u5206\u7684\u8D62"
        ],
        minPlayers: 2,
        tags: [
          "competitive",
          "seated",
          "chinese"
        ],
        options: {
          rounds: 5,
          seconds: 9
        },
        content: [
          {
            q: "\u4E00 _ \u9C7C",
            options: [
              "\u6761",
              "\u672C",
              "\u6735",
              "\u8F86"
            ],
            answer: 0
          },
          {
            q: "\u4E00 _ \u5723\u8BDE\u6811",
            options: [
              "\u53CC",
              "\u5C01",
              "\u5F20",
              "\u68F5"
            ],
            answer: 3
          },
          {
            q: "\u4E00 _ \u9A6F\u9E7F",
            options: [
              "\u672C",
              "\u5F20",
              "\u628A",
              "\u53EA"
            ],
            answer: 3
          },
          {
            q: "\u4E00 _ \u889C\u5B50",
            options: [
              "\u5C01",
              "\u53CC",
              "\u68F5",
              "\u8F86"
            ],
            answer: 1
          },
          {
            q: "\u4E00 _ \u8D3A\u5361",
            options: [
              "\u6761",
              "\u5F20",
              "\u5339",
              "\u68F5"
            ],
            answer: 1
          },
          {
            q: "\u4E00 _ \u96E8\u4F1E",
            options: [
              "\u672C",
              "\u6735",
              "\u628A",
              "\u53EA"
            ],
            answer: 2
          },
          {
            q: "\u4E00 _ \u4FE1",
            options: [
              "\u68F5",
              "\u5C01",
              "\u8F86",
              "\u53CC"
            ],
            answer: 1
          },
          {
            q: "\u4E00 _ \u82B1",
            options: [
              "\u6761",
              "\u8F86",
              "\u6735",
              "\u672C"
            ],
            answer: 2
          },
          {
            q: "\u4E00 _ \u8F66",
            options: [
              "\u8F86",
              "\u53CC",
              "\u6735",
              "\u5C01"
            ],
            answer: 0
          },
          {
            q: "\u4E00 _ \u4E66",
            options: [
              "\u6761",
              "\u5339",
              "\u672C",
              "\u53EA"
            ],
            answer: 2
          },
          {
            q: "\u4E00 _ \u8863\u670D",
            options: [
              "\u68F5",
              "\u5C01",
              "\u8F86",
              "\u4EF6"
            ],
            answer: 3
          },
          {
            q: "\u4E00 _ \u9A6C",
            options: [
              "\u672C",
              "\u5C01",
              "\u5339",
              "\u6735"
            ],
            answer: 2
          },
          {
            q: "\u4E00 _ \u6865",
            options: [
              "\u53CC",
              "\u4EF6",
              "\u5EA7",
              "\u6735"
            ],
            answer: 2
          },
          {
            q: "\u4E00 _ \u996D",
            options: [
              "\u8F86",
              "\u7897",
              "\u5339",
              "\u6761"
            ],
            answer: 1
          },
          {
            q: "\u4E00 _ \u6B4C",
            options: [
              "\u53CC",
              "\u9996",
              "\u68F5",
              "\u5339"
            ],
            answer: 1
          },
          {
            q: "\u4E00 _ \u661F\u661F",
            options: [
              "\u4EF6",
              "\u9897",
              "\u8F86",
              "\u5C01"
            ],
            answer: 1
          },
          {
            q: "\u4E00 _ \u98DE\u673A",
            options: [
              "\u672C",
              "\u67B6",
              "\u53CC",
              "\u6735"
            ],
            answer: 1
          },
          {
            q: "\u4E00 _ \u5200",
            options: [
              "\u5C01",
              "\u628A",
              "\u5339",
              "\u9996"
            ],
            answer: 1
          },
          {
            q: "\u4E00 _ \u7535\u5F71",
            options: [
              "\u53CC",
              "\u6761",
              "\u90E8",
              "\u68F5"
            ],
            answer: 2
          },
          {
            q: "\u4E00 _ \u6C34",
            options: [
              "\u676F",
              "\u9996",
              "\u8F86",
              "\u53EA"
            ],
            answer: 0
          },
          {
            q: "\u4E00 _ \u7B77\u5B50",
            options: [
              "\u5EA7",
              "\u6735",
              "\u53CC",
              "\u5339"
            ],
            answer: 2
          },
          {
            q: "\u4E00 _ \u5C71",
            options: [
              "\u4EF6",
              "\u5EA7",
              "\u53CC",
              "\u5C01"
            ],
            answer: 1
          },
          {
            q: "\u4E00 _ \u88E4\u5B50",
            options: [
              "\u8F86",
              "\u9996",
              "\u672C",
              "\u6761"
            ],
            answer: 3
          },
          {
            q: "\u4E00 _ \u5E3D\u5B50",
            options: [
              "\u5C01",
              "\u9876",
              "\u8F86",
              "\u9996"
            ],
            answer: 1
          },
          {
            q: "\u4E00 _ \u94A2\u7434",
            options: [
              "\u67B6",
              "\u6761",
              "\u6735",
              "\u5C01"
            ],
            answer: 0
          }
        ],
        duel: true,
        maxPlayers: 2,
        minutes: 2,
        ready: true
      },
      {
        id: "duel-sleigh-steering",
        cat: "quiz",
        name: "Sleigh Steering Test",
        nameZh: "\u96EA\u6A47\u65B9\u5411\u8003\u8BD5",
        type: "choice",
        icon: "\u{1F9ED}",
        tagline: "The examiner is Santa, bring kopi money",
        taglineZh: "\u8003\u5B98\u662F\u5723\u8BDE\u8001\u4EBA",
        rules: [
          "An arrow appears with a colour",
          "Green: same way. Red: opposite",
          "First right tap wins"
        ],
        rulesZh: [
          "\u51FA\u73B0\u7BAD\u5934\u548C\u989C\u8272",
          "\u7EFF\u8272\u76F8\u540C\uFF0C\u7EA2\u8272\u76F8\u53CD",
          "\u5148\u70B9\u5BF9\u7684\u8D62"
        ],
        minPlayers: 2,
        tags: [
          "competitive",
          "easy",
          "seated",
          "food",
          "local",
          "money"
        ],
        options: {
          rounds: 5,
          seconds: 6
        },
        content: [
          {
            q: "\u{1F7E2} \u2B06\uFE0F \u{1F7E2}\nGREEN: tap the same way\n\u7EFF\uFF1A\u70B9\u76F8\u540C\u65B9\u5411",
            options: [
              "Up\n\u4E0A",
              "Down\n\u4E0B",
              "Left\n\u5DE6",
              "Right\n\u53F3"
            ],
            answer: 0
          },
          {
            q: "\u{1F7E2} \u{1F7E2} \u2B06\uFE0F \u{1F7E2} \u{1F7E2}\nGREEN: tap the same way\n\u7EFF\uFF1A\u70B9\u76F8\u540C\u65B9\u5411",
            options: [
              "Up\n\u4E0A",
              "Down\n\u4E0B",
              "Left\n\u5DE6",
              "Right\n\u53F3"
            ],
            answer: 0
          },
          {
            q: "\u{1F7E2} \u{1F7E2} \u{1F7E2} \u2B06\uFE0F \u{1F7E2} \u{1F7E2} \u{1F7E2}\nGREEN: tap the same way\n\u7EFF\uFF1A\u70B9\u76F8\u540C\u65B9\u5411",
            options: [
              "Up\n\u4E0A",
              "Down\n\u4E0B",
              "Left\n\u5DE6",
              "Right\n\u53F3"
            ],
            answer: 0
          },
          {
            q: "\u{1F534} \u2B06\uFE0F \u{1F534}\nRED: tap the opposite\n\u7EA2\uFF1A\u70B9\u76F8\u53CD\u65B9\u5411",
            options: [
              "Up\n\u4E0A",
              "Down\n\u4E0B",
              "Left\n\u5DE6",
              "Right\n\u53F3"
            ],
            answer: 1
          },
          {
            q: "\u{1F534} \u{1F534} \u2B06\uFE0F \u{1F534} \u{1F534}\nRED: tap the opposite\n\u7EA2\uFF1A\u70B9\u76F8\u53CD\u65B9\u5411",
            options: [
              "Up\n\u4E0A",
              "Down\n\u4E0B",
              "Left\n\u5DE6",
              "Right\n\u53F3"
            ],
            answer: 1
          },
          {
            q: "\u{1F534} \u{1F534} \u{1F534} \u2B06\uFE0F \u{1F534} \u{1F534} \u{1F534}\nRED: tap the opposite\n\u7EA2\uFF1A\u70B9\u76F8\u53CD\u65B9\u5411",
            options: [
              "Up\n\u4E0A",
              "Down\n\u4E0B",
              "Left\n\u5DE6",
              "Right\n\u53F3"
            ],
            answer: 1
          },
          {
            q: "\u{1F7E2} \u2B07\uFE0F \u{1F7E2}\nGREEN: tap the same way\n\u7EFF\uFF1A\u70B9\u76F8\u540C\u65B9\u5411",
            options: [
              "Up\n\u4E0A",
              "Down\n\u4E0B",
              "Left\n\u5DE6",
              "Right\n\u53F3"
            ],
            answer: 1
          },
          {
            q: "\u{1F7E2} \u{1F7E2} \u2B07\uFE0F \u{1F7E2} \u{1F7E2}\nGREEN: tap the same way\n\u7EFF\uFF1A\u70B9\u76F8\u540C\u65B9\u5411",
            options: [
              "Up\n\u4E0A",
              "Down\n\u4E0B",
              "Left\n\u5DE6",
              "Right\n\u53F3"
            ],
            answer: 1
          },
          {
            q: "\u{1F7E2} \u{1F7E2} \u{1F7E2} \u2B07\uFE0F \u{1F7E2} \u{1F7E2} \u{1F7E2}\nGREEN: tap the same way\n\u7EFF\uFF1A\u70B9\u76F8\u540C\u65B9\u5411",
            options: [
              "Up\n\u4E0A",
              "Down\n\u4E0B",
              "Left\n\u5DE6",
              "Right\n\u53F3"
            ],
            answer: 1
          },
          {
            q: "\u{1F534} \u2B07\uFE0F \u{1F534}\nRED: tap the opposite\n\u7EA2\uFF1A\u70B9\u76F8\u53CD\u65B9\u5411",
            options: [
              "Up\n\u4E0A",
              "Down\n\u4E0B",
              "Left\n\u5DE6",
              "Right\n\u53F3"
            ],
            answer: 0
          },
          {
            q: "\u{1F534} \u{1F534} \u2B07\uFE0F \u{1F534} \u{1F534}\nRED: tap the opposite\n\u7EA2\uFF1A\u70B9\u76F8\u53CD\u65B9\u5411",
            options: [
              "Up\n\u4E0A",
              "Down\n\u4E0B",
              "Left\n\u5DE6",
              "Right\n\u53F3"
            ],
            answer: 0
          },
          {
            q: "\u{1F534} \u{1F534} \u{1F534} \u2B07\uFE0F \u{1F534} \u{1F534} \u{1F534}\nRED: tap the opposite\n\u7EA2\uFF1A\u70B9\u76F8\u53CD\u65B9\u5411",
            options: [
              "Up\n\u4E0A",
              "Down\n\u4E0B",
              "Left\n\u5DE6",
              "Right\n\u53F3"
            ],
            answer: 0
          },
          {
            q: "\u{1F7E2} \u2B05\uFE0F \u{1F7E2}\nGREEN: tap the same way\n\u7EFF\uFF1A\u70B9\u76F8\u540C\u65B9\u5411",
            options: [
              "Up\n\u4E0A",
              "Down\n\u4E0B",
              "Left\n\u5DE6",
              "Right\n\u53F3"
            ],
            answer: 2
          },
          {
            q: "\u{1F7E2} \u{1F7E2} \u2B05\uFE0F \u{1F7E2} \u{1F7E2}\nGREEN: tap the same way\n\u7EFF\uFF1A\u70B9\u76F8\u540C\u65B9\u5411",
            options: [
              "Up\n\u4E0A",
              "Down\n\u4E0B",
              "Left\n\u5DE6",
              "Right\n\u53F3"
            ],
            answer: 2
          },
          {
            q: "\u{1F7E2} \u{1F7E2} \u{1F7E2} \u2B05\uFE0F \u{1F7E2} \u{1F7E2} \u{1F7E2}\nGREEN: tap the same way\n\u7EFF\uFF1A\u70B9\u76F8\u540C\u65B9\u5411",
            options: [
              "Up\n\u4E0A",
              "Down\n\u4E0B",
              "Left\n\u5DE6",
              "Right\n\u53F3"
            ],
            answer: 2
          },
          {
            q: "\u{1F534} \u2B05\uFE0F \u{1F534}\nRED: tap the opposite\n\u7EA2\uFF1A\u70B9\u76F8\u53CD\u65B9\u5411",
            options: [
              "Up\n\u4E0A",
              "Down\n\u4E0B",
              "Left\n\u5DE6",
              "Right\n\u53F3"
            ],
            answer: 3
          },
          {
            q: "\u{1F534} \u{1F534} \u2B05\uFE0F \u{1F534} \u{1F534}\nRED: tap the opposite\n\u7EA2\uFF1A\u70B9\u76F8\u53CD\u65B9\u5411",
            options: [
              "Up\n\u4E0A",
              "Down\n\u4E0B",
              "Left\n\u5DE6",
              "Right\n\u53F3"
            ],
            answer: 3
          },
          {
            q: "\u{1F534} \u{1F534} \u{1F534} \u2B05\uFE0F \u{1F534} \u{1F534} \u{1F534}\nRED: tap the opposite\n\u7EA2\uFF1A\u70B9\u76F8\u53CD\u65B9\u5411",
            options: [
              "Up\n\u4E0A",
              "Down\n\u4E0B",
              "Left\n\u5DE6",
              "Right\n\u53F3"
            ],
            answer: 3
          },
          {
            q: "\u{1F7E2} \u27A1\uFE0F \u{1F7E2}\nGREEN: tap the same way\n\u7EFF\uFF1A\u70B9\u76F8\u540C\u65B9\u5411",
            options: [
              "Up\n\u4E0A",
              "Down\n\u4E0B",
              "Left\n\u5DE6",
              "Right\n\u53F3"
            ],
            answer: 3
          },
          {
            q: "\u{1F7E2} \u{1F7E2} \u27A1\uFE0F \u{1F7E2} \u{1F7E2}\nGREEN: tap the same way\n\u7EFF\uFF1A\u70B9\u76F8\u540C\u65B9\u5411",
            options: [
              "Up\n\u4E0A",
              "Down\n\u4E0B",
              "Left\n\u5DE6",
              "Right\n\u53F3"
            ],
            answer: 3
          },
          {
            q: "\u{1F7E2} \u{1F7E2} \u{1F7E2} \u27A1\uFE0F \u{1F7E2} \u{1F7E2} \u{1F7E2}\nGREEN: tap the same way\n\u7EFF\uFF1A\u70B9\u76F8\u540C\u65B9\u5411",
            options: [
              "Up\n\u4E0A",
              "Down\n\u4E0B",
              "Left\n\u5DE6",
              "Right\n\u53F3"
            ],
            answer: 3
          },
          {
            q: "\u{1F534} \u27A1\uFE0F \u{1F534}\nRED: tap the opposite\n\u7EA2\uFF1A\u70B9\u76F8\u53CD\u65B9\u5411",
            options: [
              "Up\n\u4E0A",
              "Down\n\u4E0B",
              "Left\n\u5DE6",
              "Right\n\u53F3"
            ],
            answer: 2
          },
          {
            q: "\u{1F534} \u{1F534} \u27A1\uFE0F \u{1F534} \u{1F534}\nRED: tap the opposite\n\u7EA2\uFF1A\u70B9\u76F8\u53CD\u65B9\u5411",
            options: [
              "Up\n\u4E0A",
              "Down\n\u4E0B",
              "Left\n\u5DE6",
              "Right\n\u53F3"
            ],
            answer: 2
          },
          {
            q: "\u{1F534} \u{1F534} \u{1F534} \u27A1\uFE0F \u{1F534} \u{1F534} \u{1F534}\nRED: tap the opposite\n\u7EA2\uFF1A\u70B9\u76F8\u53CD\u65B9\u5411",
            options: [
              "Up\n\u4E0A",
              "Down\n\u4E0B",
              "Left\n\u5DE6",
              "Right\n\u53F3"
            ],
            answer: 2
          }
        ],
        duel: true,
        maxPlayers: 2,
        minutes: 2,
        ready: true
      },
      {
        id: "duel-dice-adder",
        cat: "quiz",
        name: "Santa's Dice Total",
        nameZh: "\u5723\u8BDE\u9AB0\u5B50\u52A0\u6CD5",
        type: "number",
        icon: "\u{1F3B2}",
        tagline: "The uncles do this in one second",
        taglineZh: "\u5B89\u54E5\u4EEC\u4E00\u79D2\u7B97\u597D",
        rules: [
          "A row of dice appears",
          "Add up all the dots",
          "Closest total wins"
        ],
        rulesZh: [
          "\u51FA\u73B0\u4E00\u6392\u9AB0\u5B50",
          "\u628A\u70B9\u6570\u5168\u90E8\u52A0\u8D77\u6765",
          "\u6700\u63A5\u8FD1\u7684\u8D62"
        ],
        minPlayers: 2,
        tags: [
          "competitive",
          "seated",
          "family"
        ],
        options: {
          rounds: 4,
          seconds: 15
        },
        content: [
          {
            q: "Add all the dice!\n\u5168\u90E8\u9AB0\u5B50\u52A0\u8D77\u6765\uFF01\n\u2684 \u2682 \u2680 \u2681 \u2681 \u2683",
            answer: 17
          },
          {
            q: "Add all the dice!\n\u5168\u90E8\u9AB0\u5B50\u52A0\u8D77\u6765\uFF01\n\u2684 \u2685 \u2684 \u2680 \u2680 \u2681 \u2681",
            answer: 22
          },
          {
            q: "Add all the dice!\n\u5168\u90E8\u9AB0\u5B50\u52A0\u8D77\u6765\uFF01\n\u2683 \u2682 \u2680 \u2684 \u2682 \u2682 \u2683 \u2680",
            answer: 24
          },
          {
            q: "Add all the dice!\n\u5168\u90E8\u9AB0\u5B50\u52A0\u8D77\u6765\uFF01\n\u2680 \u2680 \u2681 \u2684 \u2685 \u2681",
            answer: 17
          },
          {
            q: "Add all the dice!\n\u5168\u90E8\u9AB0\u5B50\u52A0\u8D77\u6765\uFF01\n\u2680 \u2684 \u2682 \u2682 \u2684 \u2683 \u2681",
            answer: 23
          },
          {
            q: "Add all the dice!\n\u5168\u90E8\u9AB0\u5B50\u52A0\u8D77\u6765\uFF01\n\u2684 \u2683 \u2684 \u2681 \u2683 \u2681 \u2685 \u2681",
            answer: 30
          },
          {
            q: "Add all the dice!\n\u5168\u90E8\u9AB0\u5B50\u52A0\u8D77\u6765\uFF01\n\u2682 \u2681 \u2684 \u2681 \u2685 \u2681",
            answer: 20
          },
          {
            q: "Add all the dice!\n\u5168\u90E8\u9AB0\u5B50\u52A0\u8D77\u6765\uFF01\n\u2681 \u2685 \u2685 \u2684 \u2681 \u2685 \u2683",
            answer: 31
          },
          {
            q: "Add all the dice!\n\u5168\u90E8\u9AB0\u5B50\u52A0\u8D77\u6765\uFF01\n\u2683 \u2684 \u2680 \u2683 \u2680 \u2680 \u2680 \u2680",
            answer: 18
          },
          {
            q: "Add all the dice!\n\u5168\u90E8\u9AB0\u5B50\u52A0\u8D77\u6765\uFF01\n\u2684 \u2682 \u2681 \u2685 \u2685 \u2683",
            answer: 26
          },
          {
            q: "Add all the dice!\n\u5168\u90E8\u9AB0\u5B50\u52A0\u8D77\u6765\uFF01\n\u2682 \u2683 \u2684 \u2683 \u2682 \u2684 \u2681",
            answer: 26
          },
          {
            q: "Add all the dice!\n\u5168\u90E8\u9AB0\u5B50\u52A0\u8D77\u6765\uFF01\n\u2685 \u2680 \u2681 \u2681 \u2683 \u2684 \u2685 \u2684",
            answer: 31
          },
          {
            q: "Add all the dice!\n\u5168\u90E8\u9AB0\u5B50\u52A0\u8D77\u6765\uFF01\n\u2684 \u2680 \u2682 \u2681 \u2681 \u2685",
            answer: 19
          },
          {
            q: "Add all the dice!\n\u5168\u90E8\u9AB0\u5B50\u52A0\u8D77\u6765\uFF01\n\u2680 \u2680 \u2682 \u2683 \u2683 \u2681 \u2680",
            answer: 16
          },
          {
            q: "Add all the dice!\n\u5168\u90E8\u9AB0\u5B50\u52A0\u8D77\u6765\uFF01\n\u2680 \u2681 \u2682 \u2682 \u2684 \u2684 \u2681 \u2680",
            answer: 22
          },
          {
            q: "Add all the dice!\n\u5168\u90E8\u9AB0\u5B50\u52A0\u8D77\u6765\uFF01\n\u2682 \u2681 \u2683 \u2682 \u2685 \u2685",
            answer: 24
          },
          {
            q: "Add all the dice!\n\u5168\u90E8\u9AB0\u5B50\u52A0\u8D77\u6765\uFF01\n\u2685 \u2684 \u2684 \u2681 \u2684 \u2680 \u2680",
            answer: 25
          },
          {
            q: "Add all the dice!\n\u5168\u90E8\u9AB0\u5B50\u52A0\u8D77\u6765\uFF01\n\u2683 \u2682 \u2685 \u2682 \u2680 \u2680 \u2684 \u2685",
            answer: 29
          },
          {
            q: "Add all the dice!\n\u5168\u90E8\u9AB0\u5B50\u52A0\u8D77\u6765\uFF01\n\u2680 \u2683 \u2680 \u2685 \u2682 \u2682",
            answer: 18
          },
          {
            q: "Add all the dice!\n\u5168\u90E8\u9AB0\u5B50\u52A0\u8D77\u6765\uFF01\n\u2681 \u2680 \u2680 \u2683 \u2684 \u2682 \u2685",
            answer: 22
          }
        ],
        duel: true,
        maxPlayers: 2,
        minutes: 2,
        ready: true
      },
      {
        id: "duel-mosquito-duel",
        cat: "race",
        name: "Mosquito Slap-Off",
        nameZh: "\u6253\u868A\u5B50\u5BF9\u51B3",
        type: "react",
        icon: "\u{1FA78}",
        tagline: "One mosquito, two heroes",
        taglineZh: "\u4E00\u53EA\u868A\u5B50\uFF0C\u4E24\u4E2A\u82F1\u96C4",
        rules: [
          "Two hunters watch the TV",
          "Slap when the mosquito lands",
          "Slap too early and you miss"
        ],
        rulesZh: [
          "\u4E24\u4E2A\u730E\u4EBA\u770B\u7740\u7535\u89C6",
          "\u868A\u5B50\u51FA\u73B0\u5C31\u62CD",
          "\u592A\u65E9\u62CD\u5C31\u6253\u7A7A"
        ],
        minPlayers: 2,
        tags: [
          "competitive",
          "funny",
          "seated",
          "animals",
          "local"
        ],
        options: {
          rounds: 7,
          target: "\u{1F99F}",
          decoys: [
            "\u{1F98B}",
            "\u{1F41D}",
            "\u{1F41C}",
            "\u{1F41E}",
            "\u2744\uFE0F"
          ]
        },
        content: [],
        duel: true,
        maxPlayers: 2,
        minutes: 2,
        ready: true
      },
      {
        id: "duel-popcorn-shake",
        cat: "race",
        name: "Christmas Popcorn Shake",
        nameZh: "\u6447\u7206\u7C73\u82B1",
        type: "mash",
        icon: "\u{1F37F}",
        tagline: "Shake until it pops",
        taglineZh: "\u6447\u5230\u7206",
        rules: [
          "Your phone is the popcorn pot",
          "Shake it as hard as you can",
          "Most popcorn in ten seconds wins"
        ],
        rulesZh: [
          "\u624B\u673A\u5C31\u662F\u7206\u7C73\u82B1\u9505",
          "\u7528\u529B\u6447",
          "\u5341\u79D2\u7206\u6700\u591A\u7684\u8D62"
        ],
        minPlayers: 2,
        tags: [
          "crazy",
          "seated",
          "food"
        ],
        options: {
          seconds: 10,
          gesture: "shake",
          runner: "\u{1F37F}"
        },
        content: [],
        duel: true,
        maxPlayers: 2,
        minutes: 2,
        ready: true
      },
      {
        id: "duel-split-jus",
        cat: "move",
        name: "One Two Jus Splits",
        nameZh: "\u526A\u5200\u77F3\u5934\u5E03\u5288\u817F",
        type: "room",
        icon: "\u{1F938}",
        tagline: "Wear loose pants",
        taglineZh: "\u8BF7\u7A7F\u5BBD\u677E\u88E4\u5B50",
        rules: [
          "Play rock-paper-scissors",
          "Loser slides one foot further out",
          "First to fall or give up loses"
        ],
        rulesZh: [
          "\u73A9\u526A\u5200\u77F3\u5934\u5E03",
          "\u8F93\u7684\u4EBA\u811A\u5F20\u5F00\u4E00\u6B65",
          "\u5148\u8DCC\u5012\u6216\u6295\u964D\u7684\u8F93"
        ],
        minPlayers: 2,
        tags: [
          "crazy",
          "funny",
          "active",
          "local"
        ],
        options: {
          rounds: 1,
          seconds: 60,
          judge: "host",
          needs: [],
          performer: false
        },
        content: [],
        duel: true,
        maxPlayers: 2,
        note: "Stop when it hurts. Younger players only.",
        minutes: 2,
        ready: true
      },
      {
        id: "duel-coin-football",
        cat: "skill",
        name: "Christmas Coin Football",
        nameZh: "\u5723\u8BDE\u786C\u5E01\u8DB3\u7403",
        type: "room",
        icon: "\u{1F4B0}",
        tagline: "World Cup, on the dining table",
        taglineZh: "\u996D\u684C\u4E0A\u7684\u4E16\u754C\u676F",
        rules: [
          "Slide three coins across the table",
          "Flick one between the other two",
          "First goal wins"
        ],
        rulesZh: [
          "\u684C\u4E0A\u6ED1\u4E09\u4E2A\u786C\u5E01",
          "\u5F39\u4E00\u4E2A\u7A7F\u8FC7\u53E6\u5916\u4E24\u4E2A",
          "\u5148\u8FDB\u7403\u7684\u8D62"
        ],
        minPlayers: 2,
        tags: [
          "competitive",
          "seated"
        ],
        options: {
          rounds: 1,
          seconds: 90,
          judge: "host",
          needs: [
            "3 coins\n3 \u4E2A\u786C\u5E01",
            "A table\n\u684C\u5B50"
          ],
          performer: false
        },
        content: [],
        duel: true,
        maxPlayers: 2,
        minutes: 2,
        ready: true
      },
      {
        id: "duel-water-pour",
        cat: "skill",
        name: "Pour It to the Line",
        nameZh: "\u5012\u6C34\u5230\u521A\u521A\u597D",
        type: "room",
        icon: "\u{1F4A7}",
        tagline: "Barista Santa, no spilling",
        taglineZh: "\u5723\u8BDE\u5496\u5561\u5E08\uFF0C\u4E0D\u80FD\u6EF4",
        rules: [
          "Mark a line on both cups",
          "Pour in one go, no stopping",
          "Closest to the line wins"
        ],
        rulesZh: [
          "\u4E24\u4E2A\u676F\u5B50\u753B\u4E00\u6761\u7EBF",
          "\u4E00\u6B21\u5012\u5B8C\uFF0C\u4E0D\u80FD\u505C",
          "\u6700\u63A5\u8FD1\u7EBF\u7684\u8D62"
        ],
        minPlayers: 2,
        tags: [
          "easy",
          "calm",
          "seated"
        ],
        options: {
          rounds: 1,
          seconds: 45,
          judge: "host",
          needs: [
            "2 same cups\n2 \u4E2A\u4E00\u6837\u7684\u676F\u5B50",
            "Water\n\u6C34"
          ],
          performer: false
        },
        content: [],
        duel: true,
        maxPlayers: 2,
        minutes: 2,
        ready: true
      },
      {
        id: "duel-head-book-walk",
        cat: "move",
        name: "Present on Your Head",
        nameZh: "\u5934\u9876\u793C\u7269\u8D70\u8DEF",
        type: "room",
        icon: "\u{1F381}",
        tagline: "Miss Universe, North Pole round",
        taglineZh: "\u73AF\u7403\u5C0F\u59D0\u5317\u6781\u7AD9",
        rules: [
          "Put a present or book on your head",
          "Walk to the line and back, no hands",
          "First back without dropping wins"
        ],
        rulesZh: [
          "\u5934\u4E0A\u653E\u793C\u7269\u6216\u4E66",
          "\u8D70\u5230\u7EBF\u518D\u56DE\u6765\uFF0C\u4E0D\u80FD\u6276",
          "\u6CA1\u6389\u5148\u56DE\u6765\u7684\u8D62"
        ],
        minPlayers: 2,
        tags: [
          "easy",
          "funny",
          "active",
          "gifts"
        ],
        options: {
          rounds: 1,
          seconds: 60,
          judge: "host",
          needs: [
            "2 books or boxes\n2 \u672C\u4E66\u6216\u76D2\u5B50"
          ],
          performer: false
        },
        content: [],
        duel: true,
        maxPlayers: 2,
        minutes: 2,
        ready: true
      },
      {
        id: "duel-sock-pairing",
        cat: "skill",
        name: "Blind Sock Matching",
        nameZh: "\u8499\u773C\u914D\u889C\u5B50",
        type: "room",
        icon: "\u{1F9E6}",
        tagline: "The missing sock is always missing",
        taglineZh: "\u5C11\u4E00\u53EA\u7684\u6C38\u8FDC\u5C11\u4E00\u53EA",
        rules: [
          "Mix ten pairs of socks in a pile",
          "Eyes closed, find matching pairs",
          "Most pairs wins"
        ],
        rulesZh: [
          "\u628A\u5341\u53CC\u889C\u5B50\u6DF7\u5728\u4E00\u8D77",
          "\u95ED\u773C\u627E\u51FA\u6210\u53CC\u7684",
          "\u914D\u5BF9\u6700\u591A\u7684\u8D62"
        ],
        minPlayers: 2,
        tags: [
          "easy",
          "funny"
        ],
        options: {
          rounds: 1,
          seconds: 60,
          judge: "host",
          needs: [
            "10 pairs of socks\n10 \u53CC\u889C\u5B50"
          ],
          performer: false
        },
        content: [],
        duel: true,
        maxPlayers: 2,
        minutes: 2,
        ready: true
      },
      {
        id: "duel-tissue-blow",
        cat: "skill",
        name: "Snowflake Keep-Up",
        nameZh: "\u5439\u96EA\u82B1\u4E0D\u843D\u5730",
        type: "room",
        icon: "\u{1F32C}\uFE0F",
        tagline: "Blow like it is birthday cake",
        taglineZh: "\u50CF\u5439\u751F\u65E5\u86CB\u7CD5\u90A3\u6837\u5439",
        rules: [
          "One small piece of tissue each",
          "Keep it in the air by blowing",
          "Last one floating wins"
        ],
        rulesZh: [
          "\u6BCF\u4EBA\u4E00\u5C0F\u7247\u7EB8\u5DFE",
          "\u7528\u5634\u5439\uFF0C\u4E0D\u8BA9\u5B83\u6389",
          "\u6700\u540E\u8FD8\u5728\u7A7A\u4E2D\u7684\u8D62"
        ],
        minPlayers: 2,
        tags: [
          "crazy",
          "funny"
        ],
        options: {
          rounds: 1,
          seconds: 45,
          judge: "host",
          needs: [
            "Tissue paper\n\u7EB8\u5DFE"
          ],
          performer: false
        },
        content: [],
        duel: true,
        maxPlayers: 2,
        minutes: 2,
        ready: true
      },
      {
        id: "duel-air-guitar",
        cat: "music",
        name: "Air Guitar Showdown",
        nameZh: "\u7A7A\u6C14\u5409\u4ED6\u5BF9\u51B3",
        type: "room",
        icon: "\u{1F3B8}",
        tagline: "The guitar is not real. The hair is.",
        taglineZh: "\u5409\u4ED6\u662F\u5047\u7684\uFF0C\u5934\u53D1\u662F\u771F\u7684",
        rules: [
          "Play one loud song for both",
          "Play air guitar like a rock star",
          "Everyone votes for the winner"
        ],
        rulesZh: [
          "\u64AD\u4E00\u9996\u5927\u58F0\u7684\u6B4C",
          "\u50CF\u6447\u6EDA\u5DE8\u661F\u5F39\u7A7A\u6C14\u5409\u4ED6",
          "\u5927\u5BB6\u6295\u7968\u9009\u8D62\u5BB6"
        ],
        minPlayers: 2,
        tags: [
          "crazy",
          "funny",
          "music"
        ],
        options: {
          rounds: 1,
          seconds: 45,
          judge: "vote",
          needs: [
            "Music\n\u97F3\u4E50"
          ],
          performer: false
        },
        content: [],
        duel: true,
        maxPlayers: 2,
        minutes: 2,
        ready: true
      },
      {
        id: "duel-compliment-insult",
        cat: "talk",
        name: "Sweetest Pick-Up Line",
        nameZh: "\u571F\u5473\u60C5\u8BDD\u5BF9\u51B3",
        type: "room",
        icon: "\u{1F498}",
        tagline: "Are you Christmas? You come once a year.",
        taglineZh: "\u4F60\u662F\u5723\u8BDE\u8282\u5417\uFF1F\u6211\u7B49\u4E86\u4F60\u4E00\u5E74",
        rules: [
          "Take turns with a cheesy line",
          "Say it to your rival's face",
          "Everyone votes for the cheesiest"
        ],
        rulesZh: [
          "\u8F6E\u6D41\u8BF4\u4E00\u53E5\u571F\u5473\u60C5\u8BDD",
          "\u5BF9\u7740\u5BF9\u624B\u7684\u8138\u8BF4",
          "\u5927\u5BB6\u6295\u7968\u9009\u6700\u571F\u7684"
        ],
        minPlayers: 2,
        tags: [
          "crazy",
          "funny",
          "talking",
          "seated"
        ],
        options: {
          rounds: 1,
          seconds: 60,
          judge: "vote",
          needs: [],
          performer: false
        },
        content: [],
        duel: true,
        maxPlayers: 2,
        minutes: 2,
        ready: true
      }
    ];
  }
});

// data/character-ids.json
var character_ids_default;
var init_character_ids = __esm({
  "data/character-ids.json"() {
    character_ids_default = ["santa", "mrs-claus", "elf", "elf-girl", "toymaker", "baker-elf", "post-elf", "baby-santa", "surf-santa", "ninja-santa", "super-santa", "dj-santa", "space-santa", "green-santa", "rudolph", "dasher", "dancer", "prancer", "vixen", "comet", "cupid", "donner", "blitzen", "baby-deer", "moose", "snowman", "snow-lady", "snow-kid", "beach-snowman", "snow-wizard", "polar-bear", "penguin", "penguin-chick", "arctic-fox", "seal", "walrus", "narwhal", "yeti", "snowflake", "icicle", "igloo", "nutcracker", "tin-soldier", "drummer", "angel", "caroler", "caroler-girl", "jack-frost", "snow-queen", "sugar-plum", "ballerina", "candy-kid", "king-gold", "king-frank", "king-myrrh", "shepherd", "grump", "krampus", "spirit", "grandma", "grandpa", "skier", "skater", "pirate", "santa-cat", "black-cat", "corgi", "husky", "puppy", "dachshund", "bunny", "mouse", "hamster", "hedgehog", "squirrel", "raccoon", "red-fox", "bear", "panda", "owl", "brown-owl", "robin", "dove", "partridge", "goose", "turkey", "duck", "sheep", "goat", "donkey", "cow", "pig", "camel", "llama", "tiger", "orangutan", "tapir", "hornbill", "sun-bear", "monkey", "elephant", "crocodile", "dino", "dragon", "unicorn", "frog", "sloth", "koala", "capybara", "axolotl", "shark", "octopus", "palm", "durian", "gingerbread", "gingerbread-girl", "gingerbread-house", "candy-cane", "pudding", "mince-pie", "cocoa", "eggnog", "star-cookie", "cupcake", "lollipop", "marshmallow", "yule-log", "fruitcake", "orange", "milk", "boba", "tree", "gift", "gift-stack", "bauble", "star", "jingle-bell", "stocking", "snow-globe", "wreath", "candle", "light-bulb", "teddy", "robot", "jack-box", "rocking-horse", "train", "drum", "mitten", "cracker", "pinecone", "poinsettia", "coal", "fireplace", "sleigh", "moon"];
  }
});

// src/util.js
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}
function matches(guess, answers) {
  const g = plain(guess);
  return !!g && answers.some((a) => {
    const t = plain(a);
    return g === t || !/\d/.test(t) && distance(g, t) <= (t.length >= 9 ? 2 : t.length >= 5 ? 1 : 0);
  });
}
var clean, plain;
var init_util = __esm({
  "src/util.js"() {
    clean = (s, max) => [...String(s ?? "").replace(/[\p{Cc}\u061c\u200b\u200e\u200f\u202a-\u202e\u2060-\u2069\ufeff]/gu, "").replace(/\s+/g, " ").trim()].slice(0, max).join("");
    plain = (s) => String(s).toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/&/g, " and ").replace(/[^\p{L}\p{N}]+/gu, " ").replace(/\b(the|a|an)\b/g, " ").replace(/\s+/g, "");
  }
});

// src/duels.js
async function secretly(g, head, seconds, menu) {
  const [a, b] = pair(g);
  const open2 = (pid) => {
    const m = menu(pid);
    return m.options.map((_, k) => k).filter((k) => !m.off?.includes(k));
  };
  const got = await g.ask({ tv: { ...head, stage: "pick" }, seconds, phone: (pid) => ({ ui: "buttons", ...menu(pid) }), check: (v, pid) => open2(pid).includes(v) ? v : void 0 });
  return [a, b].map((pid) => got.get(pid)?.v ?? open2(pid)[rnd(open2(pid).length)]);
}
function lineOf(cells, cols, rows, need) {
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const m = cells[r * cols + c];
    if (!m) continue;
    for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      const run = [];
      for (let k = 0; k < need; k++) {
        const y = r + dr * k, x = c + dc * k;
        if (y < 0 || y >= rows || x < 0 || x >= cols || cells[y * cols + x] !== m) break;
        run.push(y * cols + x);
      }
      if (run.length === need) return run;
    }
  }
  return null;
}
var rnd, pair, reveal, beats, HANDS, SUMO, SIDES, MODES, countDice, higherBid, DUEL_TYPES;
var init_duels = __esm({
  "src/duels.js"() {
    init_util();
    rnd = (n) => Math.floor(Math.random() * n);
    pair = (g) => g.players.slice(0, 2);
    reveal = (g, head, texts, note, won, seconds = 3.5) => {
      const [a, b] = pair(g);
      return g.show(
        { ...head, stage: "reveal", picks: [{ pid: a, text: texts[0] }, { pid: b, text: texts[1] }], note, won },
        seconds,
        (pid) => won ? { ui: "verdict", good: won === pid, text: note } : { ui: "calm", text: note }
      );
    };
    beats = (x, y) => x === y ? 0 : (x - y + 3) % 3 === 1 ? 1 : -1;
    HANDS = ["\u270A Rock\n\u77F3\u5934", "\u270B Paper\n\u5E03", "\u270C\uFE0F Scissors\n\u526A\u5200"];
    SUMO = ["\u{1F4AA} Push\n\u63A8", "\u{1F4A8} Dodge\n\u95EA", "\u{1F93C} Grab\n\u62B1"];
    SIDES = ["\u2B05\uFE0F Left\n\u5DE6\u8FB9", "\u2B06\uFE0F Middle\n\u4E2D\u95F4", "\u27A1\uFE0F Right\n\u53F3\u8FB9"];
    MODES = {
      async jus(g, a, b) {
        const score = [0, 0], target = g.opt("target", 3);
        for (let round = 1; Math.max(...score) < target; round++) {
          const head = { scene: "duelpick", mode: "jus", score: [...score], target };
          const [x, y] = await secretly(g, head, g.opt("seconds", 6), () => ({ q: "One, two, jus!\n\u4E00\u4E8C\uFF0C\u51FA\uFF01", options: HANDS }));
          const r = beats(x, y);
          if (r) score[r > 0 ? 0 : 1]++;
          await reveal(g, { ...head, score: [...score] }, [HANDS[x], HANDS[y]], r ? `${g.name(r > 0 ? a : b)} \u8D62 wins it` : "\u5E73\u624B Same!", r ? r > 0 ? a : b : null, 3);
        }
        return score;
      },
      async sumo(g, a, b) {
        const steps = g.opt("steps", 3);
        let pos = 0;
        for (let i = 0; i < 30 && Math.abs(pos) < steps; i++) {
          const head = { scene: "duelpick", mode: "sumo", steps, pos };
          const [x, y] = await secretly(g, head, g.opt("seconds", 6), () => ({ q: "Pick your move\n\u9009\u4F60\u7684\u62DB", options: SUMO }));
          const r = beats(x, y);
          pos += r;
          await reveal(g, { ...head, pos }, [SUMO[x], SUMO[y]], r ? `${g.name(r > 0 ? a : b)} \u63A8\u524D\u4E00\u6B65 pushes forward` : "\u9876\u4F4F\u4E86 Nobody moves", r ? r > 0 ? a : b : null, 3);
        }
        return [Math.max(0, pos), Math.max(0, -pos)];
      },
      async penalty(g, a, b) {
        const score = [0, 0], shots = g.opt("shots", 5);
        for (let k = 0; k < 2 * shots + 10; k++) {
          const taken = [Math.ceil(k / 2), Math.floor(k / 2)];
          if (k >= 2 * shots ? k % 2 === 0 && score[0] !== score[1] : score[0] > score[1] + shots - taken[1] || score[1] > score[0] + shots - taken[0]) break;
          const s = k % 2, shooter = [a, b][s], keeper = [b, a][s];
          const head = { scene: "duelpick", mode: "penalty", score: [...score], shooter, keeper, shot: Math.floor(k / 2) + 1, shots };
          const picks = await secretly(g, head, g.opt("seconds", 6), (pid) => ({ q: pid === shooter ? "Shoot! Pick a side\n\u5C04\u95E8\uFF01\u9009\u4E00\u8FB9" : "Save it! Pick where to jump\n\u5B88\u95E8\uFF01\u9009\u4E00\u8FB9\u6251", options: SIDES }));
          const goal = picks[0] !== picks[1];
          if (goal) score[s]++;
          await reveal(g, { ...head, score: [...score], goal }, picks.map((p) => SIDES[p]), goal ? "\u8FDB\u4E86\uFF01 Goal!" : "\u6251\u51FA\u53BB\u4E86\uFF01 Saved!", goal ? shooter : keeper, 3);
        }
        return score;
      },
      async greedy(g, a, b) {
        const bank = [0, 0], rounds = g.opt("rounds", 3);
        for (let round = 1; round <= rounds; round++) {
          const pot = [0, 0], out = [false, false], bust = [false, false];
          for (let turn = 1; !(out[0] && out[1]); turn++) {
            const head = { scene: "duelpick", mode: "greedy", score: [...bank], pot: [...pot], out: [...out], round, rounds };
            const who = [a, b].filter((_, i) => !out[i]);
            const got = await g.ask({
              tv: { ...head, stage: "pick" },
              who,
              seconds: g.opt("seconds", 8),
              check: (v) => v === 0 || v === 1 ? v : void 0,
              phone: (pid) => {
                const i = pid === a ? 0 : 1;
                return { ui: "buttons", q: `RM${pot[i]}
Open another? \u518D\u5F00\u4E00\u4E2A\uFF1F`, options: ["\u{1F9E7} Open\n\u5F00", "\u270B Stop and keep it\n\u6536\u624B"] };
              }
            });
            const texts = [a, b].map((pid, i) => {
              if (out[i]) return bust[i] ? "\u{1F4A8} RM0" : `RM${pot[i]}`;
              if ((got.get(pid)?.v ?? 1) === 1) {
                out[i] = true;
                bank[i] += pot[i];
                return `\u270B RM${pot[i]}`;
              }
              if (Math.random() < 1 / 6) {
                out[i] = bust[i] = true;
                pot[i] = 0;
                return "\u{1F4A8} \u7A7A\u7684 Empty!";
              }
              const win = 2 + rnd(19);
              pot[i] += win;
              return `\u{1F9E7} +RM${win}`;
            });
            await reveal(g, { ...head, score: [...bank], pot: [...pot], out: [...out] }, texts, out[0] && out[1] ? "\u8FD9\u4E00\u56DE\u5408\u7ED3\u675F Round over" : "\u7EE7\u7EED\u5417\uFF1F Keep going?", null, 2.5);
          }
        }
        g.unit = "RM";
        return bank;
      },
      async cards(g, a, b) {
        const n = g.opt("cards", 3), score = [0, 0], face = (c) => ({ 1: "A", 11: "J", 12: "Q", 13: "K" })[c] ?? String(c);
        const hands = [0, 1].map(() => shuffle(Array.from({ length: 13 }, (_, i) => i + 1)).slice(0, n).sort((x, y) => x - y)), gone = [[], []];
        for (let round = 1; round <= n; round++) {
          const head = { scene: "duelpick", mode: "cards", score: [...score], round, rounds: n };
          const picks = await secretly(g, head, 12, (pid) => {
            const i = pid === a ? 0 : 1;
            return { q: "Play one card\n\u51FA\u4E00\u5F20\u724C", options: hands[i].map((c) => `\u{1F0CF} ${face(c)}`), off: gone[i] };
          });
          picks.forEach((k, i) => gone[i].push(k));
          const [x, y] = picks.map((k, i) => hands[i][k]), won = x === y ? null : x > y ? 0 : 1;
          if (won !== null) score[won]++;
          await reveal(g, { ...head, score: [...score] }, [`\u{1F0CF} ${face(x)}`, `\u{1F0CF} ${face(y)}`], won === null ? "\u4E00\u6837\u5927 Same size" : `${g.name([a, b][won])} \u6BD4\u8F83\u5927 is bigger`, won === null ? null : [a, b][won]);
        }
        return score;
      }
    };
    countDice = (dice, face, wild) => dice.filter((d) => d === face || wild && d === 1).length;
    higherBid = (bid, last2) => !last2 || bid.n > last2.n || bid.n === last2.n && bid.f > last2.f;
    DUEL_TYPES = {
      /** options.mode: jus, sumo, penalty, greedy or cards */
      async duelpick(g) {
        const [a, b] = pair(g);
        const score = await MODES[g.opt("mode", "jus")](g, a, b);
        g.add(a, score[0]);
        g.add(b, score[1]);
      },
      /** options: cols, rows, line, keep (only the last few pieces stay), drop (pieces fall), marks */
      async board(g) {
        const cols = g.opt("cols", 3), rows = g.opt("rows", 3), line2 = g.opt("line", 3), keep = g.opt("keep", 0), drop = g.opt("drop", false), marks = g.opt("marks", ["\u{1F385}", "\u{1F98C}"]);
        const cells = Array(cols * rows).fill(0), order2 = shuffle(pair(g)), mine = [[], []];
        const land = (i) => {
          if (!drop) return cells[i] ? -1 : i;
          for (let y = rows - 1; y >= 0; y--) {
            const k = y * cols + i % cols;
            if (!cells[k]) return k;
          }
          return -1;
        };
        const head = { scene: "board", cols, rows, marks, order: order2 };
        let last2 = null;
        for (let t = 0; ; t++) {
          const side = t % 2, pid = order2[side];
          const open2 = cells.map((_, i) => i).filter((i) => land(i) >= 0);
          if (!open2.length) return void await g.show({ ...head, cells: [...cells], stage: "over", note: "\u5E73\u624B It's a draw" }, 4);
          const fading = keep && mine[side].length >= keep ? mine[side][0] : null;
          const got = await g.ask({
            tv: { ...head, stage: "turn", cells: [...cells], turn: pid, last: last2, fading },
            who: [pid],
            seconds: g.opt("seconds", cols > 7 ? 20 : 12),
            phone: () => ({ ui: "grid", cols, rows, cells: [...cells], marks, me: side + 1, last: last2, fading, drop, confirm: cols > 7 }),
            check: (v) => open2.includes(v) ? v : void 0
          });
          last2 = land(got.get(pid)?.v ?? open2[rnd(open2.length)]);
          cells[last2] = side + 1;
          mine[side].push(last2);
          if (keep && mine[side].length > keep) cells[mine[side].shift()] = 0;
          const win = lineOf(cells, cols, rows, line2);
          if (win) {
            g.add(pid, 1);
            return void await g.show({ ...head, cells: [...cells], stage: "over", win, last: last2, won: pid, note: `${g.name(pid)} \u8D62\u4E86 wins!` }, 5, (p) => ({ ui: "verdict", good: p === pid, text: `${g.name(pid)} \u8D62\u4E86 wins!` }));
          }
        }
      },
      /** options: pairs, faces, cols */
      async pairs(g) {
        const n = g.opt("pairs", 10), cols = g.opt("cols", 5), all = g.opt("faces", ["\u{1F385}", "\u{1F98C}", "\u26C4", "\u{1F9E7}", "\u{1F3EE}", "\u{1F981}", "\u{1F35C}", "\u{1F362}", "\u{1F95F}", "\u{1F004}"]).slice(0, n);
        const deck = shuffle([...all, ...all]), rows = Math.ceil(deck.length / cols), owner = Array(deck.length).fill(null), order2 = shuffle(pair(g)), score = new Map(order2.map((p) => [p, 0]));
        const up = [];
        const view = () => deck.map((f, i) => owner[i] || up.includes(i) ? f : null);
        const head = { scene: "pairs", cols, rows, order: order2 };
        for (let side = 0; owner.includes(null) && Math.max(...score.values()) <= n / 2; ) {
          const pid = order2[side];
          up.length = 0;
          for (let k = 0; k < 2; k++) {
            const open2 = deck.map((_, i) => i).filter((i) => !owner[i] && !up.includes(i));
            const got = await g.ask({
              tv: { ...head, stage: "turn", faces: view(), owner: [...owner], turn: pid, score: Object.fromEntries(score) },
              who: [pid],
              seconds: g.opt("seconds", 12),
              phone: () => ({ ui: "grid", cols, rows, faces: view(), owner: [...owner] }),
              check: (v) => open2.includes(v) ? v : void 0
            });
            up.push(got.get(pid)?.v ?? open2[rnd(open2.length)]);
          }
          const hit = deck[up[0]] === deck[up[1]];
          if (hit) {
            score.set(pid, score.get(pid) + 1);
            for (const i of up) owner[i] = pid;
          }
          await g.show({ ...head, stage: "look", faces: view(), owner: [...owner], turn: pid, hit, score: Object.fromEntries(score) }, hit ? 1.5 : 2.5);
          if (!hit) side = 1 - side;
        }
        for (const [pid, k] of score) g.add(pid, k);
        g.unit = "pairs";
      },
      /** Liar's dice, one hand. Ones are wild until someone bids ones. */
      async dice(g) {
        const n = g.opt("dice", 5), order2 = shuffle(pair(g));
        const hands = new Map(order2.map((p) => [p, Array.from({ length: n }, () => 1 + rnd(6)).sort()]));
        const bids = [];
        let wild = true;
        for (let t = 0; ; t++) {
          const pid = order2[t % 2], last2 = bids.at(-1) ?? null, maxed = last2 && last2.n === 2 * n && last2.f === 6;
          const got = await g.ask({
            tv: { scene: "dice", stage: "bid", turn: pid, order: order2, bids: [...bids], wild, dice: n },
            who: [pid],
            seconds: g.opt("seconds", 30),
            phone: () => ({ ui: "bid", dice: hands.get(pid), last: last2, max: 2 * n, wild, canBid: !maxed }),
            rest: (p) => ({ ui: "bid", dice: hands.get(p), last: last2, wild, wait: true }),
            check: (v2) => v2 === "call" ? last2 ? v2 : void 0 : !maxed && Number.isInteger(v2?.n) && Number.isInteger(v2?.f) && v2.n >= 1 && v2.n <= 2 * n && v2.f >= 1 && v2.f <= 6 && higherBid(v2, last2) ? { n: v2.n, f: v2.f } : void 0
          });
          const v = got.get(pid)?.v ?? (last2 ? "call" : { n: 1, f: 2 });
          if (v !== "call") {
            if (v.f === 1) wild = false;
            bids.push({ pid, ...v });
            continue;
          }
          const there = countDice([...hands.values()].flat(), last2.f, wild), honest = there >= last2.n, won = honest ? last2.pid : pid;
          g.add(won, 1);
          const note = `\u4E00\u5171\u6709 ${there} \u4E2A There were ${there}. ${g.name(won)} \u8D62\u4E86 wins!`;
          return void await g.show({ scene: "dice", stage: "reveal", order: order2, bids, wild, hands: Object.fromEntries(hands), face: last2.f, there, won, called: pid, note }, 9, (p) => ({ ui: "verdict", good: p === won, text: note }));
        }
      },
      /** Say a number inside the range; whoever says the bomb loses. */
      async bomb(g) {
        let lo = g.opt("min", 1), hi = g.opt("max", 100);
        const bomb = lo + 1 + rnd(hi - lo - 1), order2 = shuffle(pair(g)), said = [];
        lo -= 1;
        hi += 1;
        for (let t = 0; ; t++) {
          const pid = order2[t % 2];
          const got = await g.ask({
            tv: { scene: "bomb", stage: "turn", turn: pid, lo: lo + 1, hi: hi - 1, said: [...said] },
            who: [pid],
            seconds: g.opt("seconds", 15),
            phone: () => ({ ui: "number", plain: true, q: `${lo + 1} \u2013 ${hi - 1}`, unit: "" }),
            check: (v2) => Number.isInteger(v2) && v2 > lo && v2 < hi ? v2 : void 0
          });
          const v = got.get(pid)?.v ?? lo + 1 + rnd(hi - lo - 1);
          said.push({ pid, v });
          if (v === bomb) {
            const won = order2[(t + 1) % 2];
            g.add(won, 1);
            return void await g.show({ scene: "bomb", stage: "boom", lost: pid, won, bomb, said }, 6, (p) => ({ ui: "verdict", good: p === won, text: `\u{1F4A3} ${bomb}` }));
          }
          if (v < bomb) lo = v;
          else hi = v;
        }
      },
      /** Live ping-pong. The field is 1000 by 600; bats are positions from 0 to 1000 across the phone. */
      async pong(g) {
        const sides = pair(g), target = g.opt("target", 5), BAT = 170, W = 1e3, H = 600;
        const at = new Map(sides.map((p) => [p, 500])), score = [0, 0];
        let ball, rest;
        const serve = (dir) => {
          ball = { x: W / 2, y: H / 2, vx: dir * 300, vy: (Math.random() - 0.5) * 260 };
          rest = Date.now() + 1300;
        };
        serve(Math.random() < 0.5 ? 1 : -1);
        const batY = (i) => BAT / 2 + at.get(sides[i]) / 1e3 * (H - BAT);
        const frame = () => ({ x: Math.round(ball.x), y: Math.round(ball.y), bats: [Math.round(batY(0)), Math.round(batY(1))], score: [...score] });
        let then = Date.now();
        await g.stream({
          tv: { scene: "pong", stage: "go", sides, target, bat: BAT, ...frame() },
          seconds: 150,
          every: 50,
          phone: (pid, inGame) => inGame ? { ui: "slide", side: sides.indexOf(pid) } : { ui: "look" },
          onAct: (pid, v) => {
            if (typeof v === "number" && v >= 0 && v <= 1e3) at.set(pid, v);
          },
          tick: (live) => {
            const now = Date.now(), dt = Math.min(0.1, (now - then) / 1e3);
            then = now;
            if (now > rest) {
              ball.x += ball.vx * dt;
              ball.y += ball.vy * dt;
              if (ball.y < 14) {
                ball.y = 14;
                ball.vy = Math.abs(ball.vy);
              }
              if (ball.y > H - 14) {
                ball.y = H - 14;
                ball.vy = -Math.abs(ball.vy);
              }
              for (const i of [0, 1]) {
                const edge = i ? W - 40 : 40, toward = i ? ball.vx > 0 : ball.vx < 0, past = i ? ball.x >= edge : ball.x <= edge, off = ball.y - batY(i);
                if (toward && past && Math.abs(off) < BAT / 2 + 16) {
                  ball.x = edge;
                  const fast = Math.min(950, Math.abs(ball.vx) * 1.08);
                  ball.vx = i ? -fast : fast;
                  ball.vy += off * 3;
                }
              }
              if (ball.x < -20 || ball.x > W + 20) {
                const s = ball.x < 0 ? 1 : 0;
                score[s]++;
                serve(s ? -1 : 1);
              }
            }
            const f = frame();
            Object.assign(live.tv, f);
            g.tv({ t: "pong", ...f });
            if (Math.max(...score) >= target) live.finish();
          }
        });
        g.add(sides[0], score[0]);
        g.add(sides[1], score[1]);
      }
    };
  }
});

// src/extra.js
async function closest(g, head, { q, unit = "", answer, noOver = false, seconds, who }) {
  const tv = { ...head, scene: "number", q, unit, noOver };
  const got = await g.ask({ tv, who, seconds, phone: () => ({ ui: "number", q, unit, noOver }), check: amount });
  const order2 = [...got].map(([pid, a]) => ({ pid, v: a.v, off: Math.abs(a.v - answer), bust: noOver && a.v > answer })).sort((a, b) => a.bust - b.bust || a.off - b.off);
  const good = order2.filter((o) => !o.bust);
  for (const o of good) g.add(o.pid, Math.round(1e3 * (1 - good.findIndex((x) => x.off === o.off) / good.length)));
  await g.show({ ...tv, answer, picks: order2.map((o) => ({ pid: o.pid, text: String(o.v), bust: o.bust })) }, 8, (pid) => ({ ui: "verdict", good: good[0]?.off === order2.find((o) => o.pid === pid)?.off && !!good.length, text: `${answer} ${line(unit)}` }));
}
async function drawAll(g, tv, seconds, task, oneLine = false) {
  const art = new Map(g.phones.map((pid) => [pid, []]));
  await g.stream({
    tv: { ...tv, scene: "say" },
    seconds,
    noPause: false,
    phone: (pid, inGame) => inGame && art.has(pid) ? { ui: "draw", ...task(pid), one: oneLine, strokes: art.get(pid) } : { ui: "look" },
    onAct: (pid, v) => {
      const mine = art.get(pid);
      if (!mine) return;
      if (v?.clear) mine.length = 0;
      else if (Array.isArray(v?.line) && v.line.length <= 200 && v.line.every(Number.isFinite) && mine.length < 900) {
        const last2 = mine.at(-1), c = Math.trunc(v.c) || 0, w = v.w === 2 ? 2 : 1, pts = v.line.map((n) => Math.round(Math.min(1e3, Math.max(0, n))));
        if (last2 && last2.c === c && last2.w === w && last2.line.length < 400 && last2.line.at(-2) === pts[0] && last2.line.at(-1) === pts[1]) last2.line.push(...pts.slice(2));
        else mine.push({ line: pts, c, w });
      }
    }
  });
  return art;
}
async function gallery(g, head, art, authors, q) {
  const options = art.map((_, k) => "ABCDEFGH"[k]), tv = { ...head, scene: "gallery", q, art, options };
  const own = (pid) => authors.flatMap((a, k) => a.includes(pid) ? [k] : []);
  const got = await g.ask({ tv, seconds: 20, phone: (pid) => ({ ui: "buttons", q, options, off: own(pid) }), check: (v, pid) => {
    const k = oneOf(art.length)(v);
    return own(pid).includes(k) ? void 0 : k;
  } });
  const counts = art.map((_, k) => [...got.values()].filter((a) => a.v === k).length), best = Math.max(...counts), winners = counts.flatMap((c, k) => c && c === best ? [k] : []);
  authors.forEach((a, k) => a.forEach((pid) => g.add(pid, Math.round(1e3 * counts[k] / Math.max(1, got.size)))));
  await g.show({ ...tv, counts, authors, winners }, 7);
}
var oneOf, speed, amount, line, CAROLS, GIFTS, EXTRA_TYPES;
var init_extra = __esm({
  "src/extra.js"() {
    init_util();
    oneOf = (n) => (v) => Number.isInteger(v) && v >= 0 && v < n ? v : void 0;
    speed = (ms, seconds) => Math.round(500 + 500 * Math.max(0, 1 - ms / (seconds * 1e3)));
    amount = (v) => typeof v === "number" && Number.isFinite(v) && v >= 0 && v < 1e9 ? v : void 0;
    line = (t) => String(t).split("\n").join(" ");
    CAROLS = {
      "jingle bells": ["\u94C3\u513F\u54CD\u53EE\u5F53", "\u53EE\u53EE\u5F53", "\u5723\u8BDE\u94C3\u58F0"],
      "joy to the world": ["\u666E\u4E16\u6B22\u817E", "\u666E\u5929\u540C\u5E86"],
      "silent night": ["\u5E73\u5B89\u591C"],
      "we wish you a merry christmas": ["\u5723\u8BDE\u5FEB\u4E50\u6B4C", "\u795D\u4F60\u5723\u8BDE\u5FEB\u4E50", "\u6211\u4EEC\u795D\u4F60\u5723\u8BDE\u5FEB\u4E50", "\u5723\u8BDE\u5FEB\u4E50"],
      "deck the halls": ["\u88C5\u9970\u5927\u5385", "\u95EA\u4EAE\u7684\u5723\u8BDE\u8282"],
      "o christmas tree": ["\u5723\u8BDE\u6811"],
      "o come all ye faithful": ["\u9F50\u6765\u5D07\u62DC"],
      "hark the herald angels sing": ["\u542C\u554A\u5929\u4F7F\u9AD8\u58F0\u5531", "\u5929\u4F7F\u6B4C\u5531"],
      "good king wenceslas": ["\u597D\u56FD\u738B\u6E29\u745F\u62C9"],
      "the first noel": ["\u5723\u8BDE\u4F73\u97F3", "\u7B2C\u4E00\u4E2A\u5723\u8BDE"],
      "away in a manger": ["\u9A6C\u69FD\u5723\u5A74"]
    };
    GIFTS = [
      ["\u{1FA74} Slippers \u62D6\u978B", 3],
      ["\u{1F96D} A box of mangoes \u4E00\u7BB1\u8292\u679C", 7],
      ["\u{1F9E6} One sock \u4E00\u53EA\u889C\u5B50", 1],
      ["\u{1F48D} Gold ring \u91D1\u6212\u6307", 12],
      ["\u{1F35C} Instant noodles \u6CE1\u9762", 4],
      ["\u{1F4F1} New phone \u65B0\u624B\u673A", 15],
      ["\u{1F9E7} Mystery ang pow \u795E\u79D8\u7EA2\u5305", 14],
      ["\u{1FAA8} A rock \u77F3\u5934", 0],
      ["\u{1F357} Whole roast chicken \u6574\u53EA\u70E7\u9E21", 8],
      ["\u{1F9F4} Hotel shampoo \u9152\u5E97\u6D17\u53D1\u6C34", 2],
      ["\u{1F96E} Last year's mooncake \u53BB\u5E74\u7684\u6708\u997C", 1],
      ["\u{1F3A4} Home KTV set \u5BB6\u5EADKTV", 11],
      ["\u2708\uFE0F Trip to Penang \u69DF\u57CE\u65C5\u884C", 13],
      ["\u{1F9FB} Toilet paper \u5395\u7EB8", 5],
      ["\u2615 Kopi for a year \u4E00\u5E74\u5496\u5561", 10],
      ["\u{1F41F} Salted fish \u54B8\u9C7C", 3],
      ["\u{1F9F8} Giant teddy \u5927\u718A", 6],
      ["\u{1F965} Coconut \u6930\u5B50", 2],
      ["\u{1F34D} Pineapple tarts \u9EC4\u68A8\u997C", 9],
      ["\u{1F50B} Old battery \u65E7\u7535\u6C60", 0],
      ["\u{1F6F5} A scooter \u5C0F\u6469\u6258", 16],
      ["\u{1F9C2} Salt \u76D0", 1],
      ["\u{1F3A7} Headphones \u8033\u673A", 9],
      ["\u{1F990} Prawn crackers \u867E\u997C", 5],
      ["\u{1F9F9} Broom \u626B\u628A", 2],
      ["\u{1F4A1} Fairy lights \u5F69\u706F", 4],
      ["\u{1F37E} Fancy juice \u9AD8\u7EA7\u679C\u6C41", 7],
      ["\u{1F39F}\uFE0F Durian buffet \u69B4\u83B2\u81EA\u52A9\u9910", 12],
      ["\u{1FA72} Red underwear \u7EA2\u5185\u88E4", 6],
      ["\u{1F414} A live chicken \u6D3B\u9E21", 8]
    ];
    EXTRA_TYPES = {
      /** content: { tune: "E4:1 E4:1 ...", answers }. The TV plays the tune over and over. */
      async tune(g) {
        const seconds = g.opt("seconds", 30), items = g.content(g.opt("rounds", 4)), q = "\u{1F3B5} Which song is this?\n\u8FD9\u662F\u4EC0\u4E48\u6B4C\uFF1F";
        for (const [i, item] of items.entries()) {
          const zh = CAROLS[item.answers[0].toLowerCase()] ?? [], answers = [...item.answers, ...zh], head = { scene: "guess", q, hints: [], round: i + 1, rounds: items.length };
          const got = await g.ask({ tv: { ...head, tune: item.tune }, seconds, phone: () => ({ ui: "text", q, max: 40, retry: true }), check: (v) => matches(v, answers) ? clean(v, 40) : void 0 });
          for (const [pid, a] of got) g.add(pid, speed(a.ms, seconds));
          const answer = [item.answers[0].replace(/\b[a-z]/g, (c) => c.toUpperCase()), zh[0]].filter(Boolean).join("\n");
          await g.show({ ...head, answer, picks: [...got].map(([pid, a]) => ({ pid, text: (a.ms / 1e3).toFixed(1) + "s" })) }, 6, (pid) => ({ ui: "verdict", good: got.has(pid), text: answer }));
        }
      },
      /** Somebody in the room knows the number and types it in secret. options: by ("host" or each player in turn), unit, noOver, ask, guess. */
      async known(g) {
        const rounds = g.opt("rounds", 4), unit = g.opt("unit", ""), hostId = g.room.s.hostId, line_ = shuffle([...g.phones]);
        for (let i = 0; i < rounds; i++) {
          const pid = g.opt("by") === "host" && hostId && g.room.online(hostId) ? hostId : line_[i % line_.length];
          const head = { round: i + 1, rounds }, title = g.opt("ask", "Show everyone one thing you bought\n\u62FF\u51FA\u4E00\u6837\u4F60\u4E70\u7684\u4E1C\u897F\u7ED9\u5927\u5BB6\u770B");
          const got = await g.ask({
            tv: { ...head, scene: "say", pids: [pid], title, text: `${g.name(pid)} types the answer in secret
${g.name(pid)} \u5077\u5077\u8F93\u5165\u7B54\u6848` },
            who: [pid],
            crowd: true,
            seconds: 90,
            phone: () => ({ ui: "number", q: g.opt("secret", "What did it cost? Keep it secret\n\u591A\u5C11\u94B1\uFF1F\u522B\u8BA9\u4EBA\u770B\u5230"), unit }),
            check: (v) => amount(v) ? v : void 0
          });
          if (!got.has(pid)) continue;
          await closest(g, head, { q: g.opt("guess", "What did it cost?\n\u731C\u731C\u591A\u5C11\u94B1\uFF1F"), unit, answer: got.get(pid).v, noOver: g.opt("noOver", false), seconds: g.opt("seconds", 25), who: g.phones.filter((p) => p !== pid) });
        }
      },
      /** content: { q }, a yes or no question. Then everyone guesses how many said yes. */
      async headcount(g) {
        const items = g.content(g.opt("rounds", 5)), options = ["Yes\n\u6709", "No\n\u6CA1\u6709"];
        for (const [i, item] of items.entries()) {
          const head = { round: i + 1, rounds: items.length };
          const said = await g.ask({ tv: { ...head, scene: "say", title: item.q, text: "Answer honestly. Nobody will see it.\n\u8001\u5B9E\u56DE\u7B54\uFF0C\u6CA1\u6709\u4EBA\u4F1A\u770B\u5230\u3002" }, seconds: g.opt("seconds", 20), phone: () => ({ ui: "buttons", q: item.q, options }), check: oneOf(2) });
          if (!said.size) continue;
          const yes = [...said.values()].filter((a) => a.v === 0).length;
          await closest(g, head, { q: `${item.q}
${said.size} answered. How many said yes? ${said.size} \u4E2A\u4EBA\u56DE\u7B54\uFF0C\u51E0\u4E2A\u8BF4\u201C\u6709\u201D\uFF1F`, unit: "\u4EBA", answer: yes, seconds: 20 });
        }
      },
      /** The stacking happens on each phone; phones report their height. */
      async stack(g) {
        const seconds = g.opt("seconds", 45), best = new Map(g.phones.map((pid) => [pid, 0])), at = /* @__PURE__ */ new Map(), head = { scene: "race", runner: "\u{1F381}", goal: 20, gesture: "stack" };
        await g.show({ ...head, stage: "ready", progress: {} }, 4, () => ({ ui: "ready", text: "Tap to drop each present\n\u70B9\u4E00\u4E0B\uFF0C\u653E\u4E0B\u793C\u7269" }));
        await g.stream({
          tv: { ...head, stage: "go", progress: {} },
          seconds,
          phone: (pid, inGame) => inGame ? { ui: "stack" } : { ui: "look" },
          onAct: (pid, v) => {
            if (!best.has(pid) || Date.now() - (at.get(pid) ?? 0) < 150) return;
            at.set(pid, Date.now());
            if (v === best.get(pid) + 1) best.set(pid, v);
          },
          tick: (live) => {
            live.tv.progress = Object.fromEntries(best);
            g.tv({ t: "progress", progress: live.tv.progress });
          }
        });
        for (const [pid, n] of best) g.add(pid, n);
        g.unit = "presents";
        await g.show({ ...head, stage: "done", progress: Object.fromEntries(best) }, 5);
      },
      /** Flying happens on each phone. A phone says it is still flying once a second, and "out" when it crashes. */
      async dodge(g) {
        const seconds = g.opt("seconds", 90), secs = new Map(g.phones.map((pid) => [pid, 0])), alive = new Set(g.phones), head = { scene: "race", runner: "\u{1F6F7}", goal: seconds, gesture: "steer" };
        await g.show({ ...head, stage: "ready", progress: {} }, 4, () => ({ ui: "ready", text: "Hold left or right to steer\n\u6309\u4F4F\u5DE6\u6216\u53F3\u6765\u63A7\u5236\u96EA\u6A47" }));
        const t0 = Date.now(), beat = new Map([...alive].map((pid) => [pid, t0 + 3e3])), many = alive.size > 1;
        await g.stream({
          tv: { ...head, stage: "go", progress: {} },
          seconds,
          phone: (pid, inGame) => !inGame ? { ui: "look" } : alive.has(pid) ? { ui: "dodge" } : { ui: "calm", text: "You hit something! Watch the others\n\u4F60\u649E\u5230\u4E86\uFF01\u770B\u522B\u4EBA\u98DE" },
          onAct: (pid, v) => {
            if (!alive.has(pid)) return;
            beat.set(pid, Date.now());
            if (v === "out") {
              alive.delete(pid);
              g.sync();
            }
          },
          tick: (live) => {
            const now = Date.now();
            for (const pid of alive) {
              secs.set(pid, (now - t0) / 1e3);
              if (now - beat.get(pid) > 5e3 || !g.players.includes(pid)) {
                alive.delete(pid);
                g.sync();
              }
            }
            live.tv.progress = Object.fromEntries([...secs].map(([p, s]) => [p, Math.round(s * 10) / 10]));
            g.tv({ t: "progress", progress: live.tv.progress });
            if (alive.size < (many ? 2 : 1)) live.finish();
          }
        });
        for (const [pid, s] of secs) g.add(pid, Math.round(s * 10) + (alive.has(pid) ? 10 : 0));
        g.unit = "points";
        await g.show({ ...head, stage: "done", progress: Object.fromEntries(secs) }, 5);
      },
      /** Everyone draws the same word, then the drawings meet in pairs. */
      async doodle(g) {
        const items = g.content(g.opt("rounds", 2));
        for (const [i, word] of items.entries()) {
          const head = { round: i + 1, rounds: items.length };
          const art = await drawAll(g, { ...head, title: word, text: "Everyone draws this on their phone\n\u5927\u5BB6\u5728\u624B\u673A\u4E0A\u753B\u8FD9\u4E2A" }, g.opt("seconds", 40), () => ({ word: line(word) }));
          const done = shuffle([...art].filter(([, s]) => s.length));
          if (done.length === 1) g.add(done[0][0], 500);
          const size = Math.max(2, Math.ceil(done.length / 6)), groups = [];
          for (let k = 0; k < done.length; k += size) groups.push(done.slice(k, k + size));
          if (groups.length > 1 && groups.at(-1).length === 1) groups.at(-2).push(...groups.pop());
          for (const group of groups) if (group.length > 1) await gallery(g, head, group.map(([, s]) => [s]), group.map(([pid]) => [pid]), `${word}
Which is better? \u54EA\u4E2A\u753B\u5F97\u597D\uFF1F`);
        }
      },
      /** Three people draw one snowman without seeing each other's part. Always at least two snowmen, so there is something to vote on. */
      async franken(g) {
        const PARTS = [["The head\n\u5934", "Neck at the bottom, in the middle\n\u8116\u5B50\u5728\u4E0B\u9762\u6B63\u4E2D\u95F4"], ["The body\n\u8EAB\u4F53", "Neck at the top, waist at the bottom\n\u4E0A\u9762\u63A5\u8116\u5B50\uFF0C\u4E0B\u9762\u63A5\u811A"], ["The legs\n\u811A", "Waist at the top, in the middle\n\u4E0A\u9762\u6B63\u4E2D\u95F4\u63A5\u8EAB\u4F53"]];
        for (let i = 0, rounds = g.opt("rounds", 1); i < rounds; i++) {
          const people = shuffle([...g.phones]), n = Math.max(2, Math.min(7, Math.ceil(people.length / 3))), spot = new Map(people.map((pid, k) => [pid, [k % n, Math.floor(k / n) % 3]]));
          const head = { round: i + 1, rounds };
          const art = await drawAll(g, { ...head, title: "Draw your part of a snowman!\n\u753B\u96EA\u4EBA\u7684\u4E00\u90E8\u5206\uFF01", text: "Check your phone: head, body or legs?\n\u770B\u624B\u673A\uFF1A\u4F60\u753B\u5934\u3001\u8EAB\u4F53\u8FD8\u662F\u811A\uFF1F" }, g.opt("seconds", 45), (pid) => {
            const [word, tip] = PARTS[spot.get(pid)[1]];
            return { word: line(word), tip };
          });
          const men = Array.from({ length: n }, () => [[], [], []]), authors = men.map(() => []);
          for (const [pid, [k, part]] of spot) {
            men[k][part].push(...art.get(pid));
            authors[k].push(pid);
          }
          await gallery(g, head, men, authors, "Which snowman is the best?\n\u54EA\u4E2A\u96EA\u4EBA\u6700\u68D2\uFF1F");
        }
      },
      /** content: { items }. One disappears; the wrong choices were never there, so only memory helps. */
      async memory(g) {
        const items = g.content(g.opt("rounds", 5)), all = [...new Set((g.def.content ?? []).flatMap((c) => c.items))], seconds = g.opt("seconds", 12);
        for (const [i, item] of items.entries()) {
          const head = { round: i + 1, rounds: items.length }, list2 = shuffle([...item.items]), gone = list2[Math.floor(Math.random() * list2.length)];
          await g.show({ ...head, scene: "say", big: list2, title: "Remember these!\n\u8BB0\u4F4F\u8FD9\u4E9B\uFF01" }, Math.max(4, 9 - i));
          const options = shuffle([gone, ...shuffle(all.filter((x) => !list2.includes(x))).slice(0, 3)]), answer = options.indexOf(gone);
          const tv = { ...head, scene: "choice", q: `Which one is gone? \u5C11\u4E86\u54EA\u4E00\u6837\uFF1F
${shuffle(list2.filter((x) => x !== gone)).join(" ")}`, options };
          const got = await g.ask({ tv, seconds, phone: () => ({ ui: "buttons", q: "Which one is gone?\n\u5C11\u4E86\u54EA\u4E00\u6837\uFF1F", options }), check: oneOf(options.length) });
          for (const [pid, a] of got) if (a.v === answer) g.add(pid, speed(a.ms, seconds));
          await g.show({ ...tv, answer, picks: [...got].map(([pid, a]) => ({ pid, v: a.v })) }, 5, (pid) => ({ ui: "verdict", good: got.get(pid)?.v === answer, text: gone }));
        }
      },
      /** content: { q }. Letters go up without names; four people could have written each one. */
      async letters(g) {
        const items = g.content(g.opt("rounds", 1));
        for (const item of items) {
          const wrote = await g.ask({ tv: { scene: "say", title: item.q, text: "Write to Santa on your phone\n\u7528\u624B\u673A\u5199\u7ED9\u5723\u8BDE\u8001\u4EBA" }, seconds: g.opt("seconds", 45), phone: () => ({ ui: "text", q: item.q, max: 80, label: "Your name stays hidden\n\u4E0D\u4F1A\u663E\u793A\u4F60\u7684\u540D\u5B57" }), check: (v) => clean(v, 80) || void 0 });
          const letters = shuffle([...wrote]).slice(0, g.opt("letters", 6));
          for (const [k, [author, a]] of letters.entries()) {
            const maybe = shuffle([author, ...shuffle(g.players.filter((p) => p !== author)).slice(0, 3)]), answer = maybe.indexOf(author), options = maybe.map((p) => g.name(p));
            const tv = { scene: "choice", q: `\u{1F48C} \u201C${a.v}\u201D`, options, nominees: maybe, round: k + 1, rounds: letters.length };
            const got = await g.ask({ tv, who: g.phones.filter((p) => p !== author), seconds: 18, phone: () => ({ ui: "buttons", q: "Who wrote this?\n\u8FD9\u662F\u8C01\u5199\u7684\uFF1F", options, nominees: maybe }), check: oneOf(maybe.length) });
            for (const [pid, x] of got) if (x.v === answer) g.add(pid, 1e3);
            else g.add(author, 200);
            await g.show({ ...tv, answer, picks: [...got].map(([pid, x]) => ({ pid, v: x.v })) }, 6, (pid) => ({ ui: "verdict", good: pid === author || got.get(pid)?.v === answer, text: `It was ${g.name(author)}
\u662F ${g.name(author)}` }));
          }
        }
      },
      /** Two true things and a lie from everyone, then up to `rounds` people on the TV. */
      async truths(g) {
        const ASK = [["Something true about you", "\u5173\u4E8E\u4F60\u7684\u4E00\u4EF6\u771F\u4E8B"], ["Another true thing", "\u53E6\u4E00\u4EF6\u771F\u4E8B"], ["Now a lie people will believe", "\u73B0\u5728\u7F16\u4E00\u4E2A\u5927\u5BB6\u4F1A\u4FE1\u7684\u8C0E\u8BDD"]], mine = new Map(g.phones.map((pid) => [pid, []]));
        for (const [k, [en, zh]] of ASK.entries()) {
          const got = await g.ask({ tv: { scene: "say", title: `${en}
${zh}`, text: `${k + 1} / 3` }, seconds: g.opt("seconds", 60), phone: () => ({ ui: "text", q: `${en}
${zh}`, max: 60, label: `${k + 1} / 3` }), check: (v) => clean(v, 60) || void 0 });
          for (const [pid, a] of got) mine.get(pid)?.push(a.v);
        }
        const ready = shuffle([...mine].filter(([pid, l]) => l.length === 3 && g.players.includes(pid))).slice(0, g.opt("rounds", 5));
        for (const [i, [pid, list2]] of ready.entries()) {
          const order2 = shuffle([0, 1, 2]), options = order2.map((k) => list2[k]), answer = order2.indexOf(2), name = g.name(pid);
          const tv = { scene: "choice", q: `Which one is ${name}'s lie?
\u54EA\u4E00\u4E2A\u662F ${name} \u7684\u8C0E\u8BDD\uFF1F`, options, round: i + 1, rounds: ready.length };
          const got = await g.ask({ tv, who: g.phones.filter((p) => p !== pid), seconds: 25, phone: () => ({ ui: "buttons", q: tv.q, options }), check: oneOf(3) });
          for (const [p, a] of got) if (a.v === answer) g.add(p, 1e3);
          else g.add(pid, 200);
          await g.show({ ...tv, answer, picks: [...got].map(([p, a]) => ({ pid: p, v: a.v })) }, 7, (p) => ({ ui: "verdict", good: p === pid || got.get(p)?.v === answer, text: `The lie: ${options[answer]}
\u8C0E\u8BDD\uFF1A${options[answer]}` }));
        }
      },
      /** Everyone picks a target or ducks; all throws land at once. One life a turn at most, and no ducking twice in a row. */
      async royale(g) {
        const people = shuffle([...g.phones]), lives = new Map(people.map((pid) => [pid, 3])), ducked = /* @__PURE__ */ new Set();
        const alive = () => people.filter((pid) => lives.get(pid) > 0 && g.players.includes(pid));
        for (let turn = 1; turn <= 10 && alive().length > 1; turn++) {
          const up = alive(), duck = up.length, options = [...up.map((pid) => g.name(pid)), "Duck! \u8EB2\u5F00"], nominees = [...up, null], head = { scene: "royale", order: people, round: turn, rounds: 10 };
          const off = (pid) => [up.indexOf(pid), ...ducked.has(pid) ? [duck] : []];
          const got = await g.ask({
            tv: { ...head, stage: "pick", lives: Object.fromEntries(lives) },
            who: up,
            seconds: g.opt("seconds", 12) > 30 ? 12 : g.opt("seconds", 12),
            phone: (pid) => ({ ui: "buttons", q: "Throw at someone, or duck\n\u4E22\u8C01\uFF1F\u8FD8\u662F\u8EB2\u5F00\uFF1F", options, nominees, off: off(pid) }),
            rest: () => ({ ui: "calm", text: "You're a snowman now. Cheer!\n\u4F60\u53D8\u6210\u96EA\u4EBA\u4E86\uFF0C\u7ED9\u5927\u5BB6\u52A0\u6CB9\uFF01" }),
            check: (v, pid) => {
              const k = oneOf(options.length)(v);
              return off(pid).includes(k) ? void 0 : k;
            }
          });
          const hiding = new Set([...got].filter(([, a]) => a.v === duck).map(([pid]) => pid)), throws = [...got].filter(([, a]) => a.v !== duck).map(([from, a]) => ({ from, to: up[a.v], hit: !hiding.has(up[a.v]) }));
          ducked.clear();
          for (const pid of hiding) ducked.add(pid);
          const hit = new Set(throws.filter((t) => t.hit).map((t) => t.to));
          for (const pid of hit) lives.set(pid, lives.get(pid) - 1);
          for (const t of throws) if (t.hit) g.add(t.from, 10);
          for (const pid of alive()) g.add(pid, 1e3);
          await g.show({ ...head, stage: "reveal", lives: Object.fromEntries(lives), throws, ducked: [...hiding] }, 5, (pid) => up.includes(pid) ? { ui: "verdict", good: !hit.has(pid), text: hiding.has(pid) ? "You ducked\n\u4F60\u8EB2\u5F00\u4E86" : hit.has(pid) ? "You got hit!\n\u4F60\u88AB\u6253\u4E2D\u4E86\uFF01" : "Nobody hit you\n\u6CA1\u4EBA\u6253\u4E2D\u4F60" } : { ui: "look" });
        }
        for (const pid of alive()) g.add(pid, 500);
      },
      /** content: { q }, a mission. A few minutes to do it, then the other person confirms. */
      async mission(g) {
        const people = [...g.phones], items = g.content(Math.min(people.length, g.def.content.length)), task = new Map(people.map((pid, k) => [pid, items[k % items.length].q])), secret = (pid) => ({ ui: "secret", label: "Your secret mission\n\u4F60\u7684\u79D8\u5BC6\u4EFB\u52A1", text: task.get(pid) ?? "" });
        await g.show({ scene: "say", title: "Everyone has a secret mission\n\u6BCF\u4E2A\u4EBA\u90FD\u6709\u79D8\u5BC6\u4EFB\u52A1", text: "Do it before time runs out, and don't get noticed\n\u65F6\u95F4\u5230\u4E4B\u524D\u5077\u5077\u5B8C\u6210\uFF0C\u522B\u88AB\u53D1\u73B0", pids: people }, g.opt("seconds", 180), secret);
        const options = [...people.map((pid) => g.name(pid)), "I didn't manage \u6CA1\u5B8C\u6210"], nominees = [...people, null], none = people.length;
        const claims = await g.ask({ tv: { scene: "say", title: "Did you do it?\n\u5B8C\u6210\u4E86\u5417\uFF1F", text: "Pick the person who can confirm it\n\u9009\u4E00\u4E2A\u53EF\u4EE5\u4F5C\u8BC1\u7684\u4EBA" }, who: people, seconds: 40, phone: (pid) => ({ ui: "buttons", q: `${task.get(pid)}
Who did you do it with? \u8DDF\u8C01\u5B8C\u6210\u7684\uFF1F`, options, nominees, off: [people.indexOf(pid)] }), check: (v, pid) => {
          const k = oneOf(options.length)(v);
          return k === people.indexOf(pid) ? void 0 : k;
        } });
        let open2 = [...claims].filter(([, a]) => a.v !== none).map(([pid, a]) => ({ pid, by: people[a.v] }));
        const done = /* @__PURE__ */ new Set();
        for (let k = 0; k < 4 && open2.length; k++) {
          const now = new Map(open2.map((c) => [c.by, c]));
          const got = await g.ask({ tv: { scene: "say", title: "Is it true?\n\u662F\u771F\u7684\u5417\uFF1F", text: "Witnesses, check your phones\n\u8BC1\u4EBA\u8BF7\u770B\u624B\u673A", pids: [...now.keys()] }, who: [...now.keys()], seconds: 25, phone: (pid) => ({ ui: "buttons", q: `${g.name(now.get(pid).pid)}: ${task.get(now.get(pid).pid)}`, options: ["Yes, it happened\n\u662F\u771F\u7684", "No way\n\u6CA1\u6709"] }), check: oneOf(2) });
          for (const [by, a] of got) if (a.v === 0) done.add(now.get(by).pid);
          open2 = open2.filter((c) => now.get(c.by) !== c);
        }
        for (const pid of done) g.add(pid, 1e3);
        await g.show({ scene: "list", stage: "reveal", title: "The secret missions\n\u79D8\u5BC6\u4EFB\u52A1", rows: people.map((pid) => ({ pid, text: line(task.get(pid)), good: done.has(pid) })).sort((a, b) => b.good - a.good) }, 14, (pid) => ({ ui: "verdict", good: done.has(pid), text: done.has(pid) ? "Mission done!\n\u4EFB\u52A1\u5B8C\u6210\uFF01" : "Not confirmed\n\u6CA1\u6709\u4EBA\u4F5C\u8BC1" }));
      },
      /** On your turn, open a new present or take one that is open. Whoever loses theirs opens a new one. */
      async snatch(g) {
        const order2 = shuffle([...g.phones]), pile = shuffle([...GIFTS]), has = /* @__PURE__ */ new Map(), fresh = () => pile.pop() ?? ["\u{1F381} Mystery box \u795E\u79D8\u76D2", 5];
        const view = () => Object.fromEntries([...has].map(([pid, x]) => [pid, x[0]]));
        for (const [i, pid] of order2.entries()) {
          if (!g.players.includes(pid)) continue;
          const others = [...has.keys()], options = ["\u{1F381} Open a new one \u62C6\u65B0\u7684", ...others.map((p) => `${has.get(p)[0]} (${g.name(p)})`)], nominees = [null, ...others], head = { scene: "snatch", order: order2, turn: pid, round: i + 1, rounds: order2.length };
          const got = others.length ? await g.ask({ tv: { ...head, stage: "turn", has: view() }, who: [pid], seconds: g.opt("seconds", 12), phone: () => ({ ui: "buttons", q: "Open a new present, or take one?\n\u62C6\u65B0\u7684\uFF0C\u8FD8\u662F\u62A2\u522B\u4EBA\u7684\uFF1F", options, nominees }), check: oneOf(options.length) }) : /* @__PURE__ */ new Map();
          const from = nominees[got.get(pid)?.v ?? 0];
          if (from) {
            has.set(pid, has.get(from));
            has.set(from, fresh());
          } else has.set(pid, fresh());
          await g.show({ ...head, stage: "look", has: view(), from }, from ? 4 : 3);
        }
        for (const [pid, x] of has) g.add(pid, x[1]);
        await g.show({ scene: "snatch", stage: "reveal", order: [...has.keys()].sort((a, b) => has.get(b)[1] - has.get(a)[1]), has: view(), worth: Object.fromEntries([...has].map(([pid, x]) => [pid, x[1]])) }, 12, (pid) => ({ ui: "verdict", good: (has.get(pid)?.[1] ?? 0) >= 9, text: has.has(pid) ? `${has.get(pid)[0]}: ${has.get(pid)[1]}` : "" }));
      }
    };
  }
});

// src/types.js
var wait, HAN, both, speed2, oneOf2, lines, TYPES;
var init_types = __esm({
  "src/types.js"() {
    init_duels();
    init_extra();
    init_util();
    wait = (ms) => new Promise((r) => setTimeout(r, ms));
    HAN = /\p{Script=Han}/u;
    both = (answers) => {
      const zh = answers.find((a) => HAN.test(a));
      return zh && !HAN.test(answers[0]) ? `${answers[0]}
${zh}` : answers[0];
    };
    speed2 = (ms, seconds) => Math.round(500 + 500 * Math.max(0, 1 - ms / (seconds * 1e3)));
    oneOf2 = (n) => (v) => Number.isInteger(v) && v >= 0 && v < n ? v : void 0;
    lines = (g, got, f) => [...got].map(([pid, a]) => ({ pid, ...f(a, pid) }));
    TYPES = {
      ...DUEL_TYPES,
      ...EXTRA_TYPES,
      async choice(g) {
        const seconds = g.opt("seconds", 15);
        const items = g.content(g.opt("rounds", 6));
        for (const [i, item] of items.entries()) {
          const order2 = item.options.map((_, k) => k);
          if (g.opt("shuffle", !item.options.every((o) => /\d/.test(o)))) shuffle(order2);
          const options = order2.map((k) => item.options[k]);
          const answer = order2.indexOf(item.answer);
          const head = { scene: "choice", q: item.q, options, round: i + 1, rounds: items.length };
          const got = await g.ask({ tv: head, seconds, phone: () => ({ ui: "buttons", q: item.q, options }), check: oneOf2(options.length) });
          for (const [pid, a] of got) if (a.v === answer) g.add(pid, speed2(a.ms, seconds));
          await g.show(
            { ...head, answer, note: item.note, picks: lines(g, got, (a) => ({ v: a.v })) },
            6,
            (pid) => ({ ui: "verdict", good: got.get(pid)?.v === answer, text: options[answer] })
          );
        }
      },
      async guess(g) {
        const seconds = g.opt("seconds", 30);
        const items = g.content(g.opt("rounds", 5));
        for (const [i, item] of items.entries()) {
          const hints = item.hints ?? [];
          const head = { scene: "guess", q: item.prompt, round: i + 1, rounds: items.length };
          const got = await g.ask({
            tv: { ...head, hints },
            seconds,
            phone: () => ({ ui: "text", q: item.prompt, max: 40, retry: true }),
            check: (v) => matches(v, item.answers) ? clean(v, 40) : void 0
          });
          for (const [pid, a] of got) g.add(pid, speed2(a.ms, seconds));
          await g.show(
            { ...head, hints, answer: both(item.answers), picks: lines(g, got, (a) => ({ text: (a.ms / 1e3).toFixed(1) + "s" })) },
            6,
            (pid) => ({ ui: "verdict", good: got.has(pid), text: both(item.answers) })
          );
        }
      },
      async number(g) {
        const items = g.content(g.opt("rounds", 4));
        const noOver = g.opt("noOver", false);
        for (const [i, item] of items.entries()) {
          const head = { scene: "number", q: item.q, unit: item.unit ?? "", noOver, round: i + 1, rounds: items.length };
          const got = await g.ask({
            tv: head,
            seconds: g.opt("seconds", 20),
            phone: () => ({ ui: "number", q: item.q, unit: item.unit ?? "", noOver }),
            check: (v) => typeof v === "number" && Number.isFinite(v) && Math.abs(v) < 1e12 ? v : void 0
          });
          const order2 = [...got].map(([pid, a]) => ({ pid, v: a.v, off: Math.abs(a.v - item.answer), bust: noOver && a.v > item.answer })).sort((a, b) => a.bust - b.bust || a.off - b.off);
          const good = order2.filter((o) => !o.bust);
          for (const o of good) g.add(o.pid, Math.round(1e3 * (1 - good.findIndex((x) => x.off === o.off) / Math.max(1, good.length))));
          await g.show(
            { ...head, answer: item.answer, picks: order2.map((o) => ({ pid: o.pid, text: String(o.v), bust: o.bust })) },
            8,
            (pid) => ({ ui: "verdict", good: good[0]?.off === order2.find((o) => o.pid === pid)?.off && !!good.length, text: `${item.answer} ${item.unit ?? ""}` })
          );
        }
      },
      async bluff(g) {
        const items = g.content(g.opt("rounds", 3));
        const shown = g.opt("shown", 5);
        for (const [i, item] of items.entries()) {
          const head = { scene: "bluff", q: item.q, round: i + 1, rounds: items.length };
          const truths = [...item.truth.split("\n"), ...item.truthAlt ? [item.truthAlt].flat() : []];
          const lies = await g.ask({
            tv: { ...head, stage: "write" },
            seconds: g.opt("seconds", 45),
            phone: () => ({ ui: "text", q: item.q, max: 40, label: "\u7F16\u4E00\u4E2A\u5047\u7B54\u6848\u9A97\u5927\u5BB6 Write a lie people will believe" }),
            check: (v, pid) => {
              const t = clean(v, 40);
              if (!t) return void 0;
              if (matches(t, truths)) {
                g.tell(pid, { t: "toast", text: "\u8FD9\u662F\u771F\u7684\u7B54\u6848\uFF01\u7F16\u4E00\u4E2A\u5047\u7684 That's the real answer! Write a lie." });
                return void 0;
              }
              return t;
            }
          });
          const byText = /* @__PURE__ */ new Map();
          for (const [pid, a] of lies) {
            const k = a.v.toLowerCase();
            (byText.get(k) ?? byText.set(k, { text: a.v, by: [] }).get(k)).by.push(pid);
          }
          const cards = shuffle([...shuffle([...byText.values()]).slice(0, shown), { text: item.truth, by: null }]);
          const options = cards.map((c) => c.text);
          const picks = await g.ask({
            tv: { ...head, stage: "pick", options },
            seconds: 25,
            phone: (pid) => ({ ui: "buttons", q: "\u54EA\u4E2A\u662F\u771F\u7684\uFF1F Which one is true?", options, off: cards.flatMap((c, k) => c.by?.includes(pid) ? [k] : []) }),
            check: (v, pid) => {
              const k = oneOf2(cards.length)(v);
              return k === void 0 || cards[k].by?.includes(pid) ? void 0 : k;
            }
          });
          const truth = cards.findIndex((c) => !c.by);
          for (const [pid, a] of picks) {
            if (a.v === truth) g.add(pid, 1e3);
            else for (const liar of cards[a.v].by) g.add(liar, 500);
          }
          await g.show(
            { ...head, stage: "reveal", options, answer: truth, truthAlt: item.truthAlt, authors: cards.map((c) => c.by), picks: lines(g, picks, (a) => ({ v: a.v })) },
            5 + 2 * cards.length,
            (pid) => ({ ui: "verdict", good: picks.get(pid)?.v === truth, text: item.truth })
          );
        }
      },
      async draw(g) {
        const seconds = g.opt("seconds", 60);
        const artists = shuffle([...g.phones]).slice(0, Math.max(1, Math.min(g.opt("rounds", 4), g.phones.length)));
        const items = g.content(artists.length);
        for (const [i, artist] of artists.entries()) {
          if (!g.players.includes(artist)) continue;
          const item = items[i % items.length];
          const word = item.word ?? item;
          const answers = [...word.split("\n"), ...item.answers ?? []];
          const right = /* @__PURE__ */ new Map();
          const strokes = [];
          const head = { scene: "draw", artist, round: i + 1, rounds: artists.length };
          await g.show({ ...head, stage: "ready" }, 4, (pid) => pid === artist ? { ui: "secret", label: "\u51C6\u5907\u753B Get ready to draw", text: word } : { ui: "look" });
          await g.stream({
            tv: { ...head, stage: "draw", strokes, right: [], letters: word.replace(/\S/g, "_") },
            seconds,
            noPause: false,
            phone: (pid, inGame) => !inGame ? { ui: "look" } : pid === artist ? { ui: "draw", word, strokes, one: g.opt("oneLine", false) } : right.has(pid) ? { ui: "sent" } : { ui: "text", q: "\u753B\u7684\u662F\u4EC0\u4E48\uFF1F What is it?", max: 40, retry: true },
            onAct: (pid, v, live) => {
              if (pid === artist) {
                if (v?.clear && !g.opt("oneLine", false)) {
                  strokes.length = 0;
                  g.tv({ t: "clear" });
                } else if (Array.isArray(v?.line) && v.line.length <= 200 && v.line.every(Number.isFinite) && strokes.length < 3e3) {
                  const stroke = { line: v.line, c: Math.trunc(v.c) || 0, w: v.w === 2 ? 2 : 1 };
                  strokes.push(stroke);
                  g.tv({ t: "stroke", stroke });
                }
                return;
              }
              if (right.has(pid)) return;
              if (!matches(v, answers)) return g.tell(pid, { t: "nope" });
              right.set(pid, Date.now() - live.startedAt);
              live.tv.right = [...right.keys()];
              g.sync();
              if (g.present().every((p) => p === artist || right.has(p))) setTimeout(live.finish, 700);
            }
          });
          for (const [pid, ms] of right) g.add(pid, speed2(ms, seconds));
          if (right.size) g.add(artist, 400 + Math.round(600 * right.size / Math.max(1, g.phones.length - 1)));
          await g.show(
            { ...head, stage: "reveal", strokes, answer: word, right: [...right.keys()] },
            6,
            (pid) => ({ ui: "verdict", good: pid === artist ? right.size > 0 : right.has(pid), text: word })
          );
        }
      },
      async vote(g) {
        const items = g.content(g.opt("rounds", 5));
        const minority = g.opt("win", "majority") === "minority";
        for (const [i, item] of items.entries()) {
          const people = !item.options;
          const nominees = people ? shuffle([...g.players]).slice(0, 4) : null;
          const options = people ? nominees.map((pid) => g.name(pid)) : item.options;
          const head = { scene: "vote", q: item.q, options, nominees, minority, round: i + 1, rounds: items.length };
          const got = await g.ask({ tv: head, seconds: g.opt("seconds", 15), clock: true, phone: () => ({ ui: "buttons", q: item.q, options, nominees }), check: oneOf2(options.length) });
          const counts = options.map((_, k) => [...got.values()].filter((a) => a.v === k).length);
          const used = counts.filter((c) => c > 0);
          const target = used.length ? minority ? Math.min(...used) : Math.max(...used) : -1;
          const winners = counts.flatMap((c, k) => c === target && c > 0 ? [k] : []);
          for (const [pid, a] of got) if (winners.includes(a.v)) g.add(pid, 1e3);
          await g.show(
            { ...head, counts, winners, picks: lines(g, got, (a) => ({ v: a.v })) },
            7,
            (pid) => ({ ui: "verdict", good: winners.includes(got.get(pid)?.v), text: winners.map((k) => options[k]).join("\u3001") || "\u6CA1\u4EBA\u6295\u7968 Nobody voted" })
          );
        }
      },
      async caption(g) {
        const items = g.content(g.opt("rounds", 2));
        for (const [i, item] of items.entries()) {
          const head = { scene: "caption", q: item.prompt, round: i + 1, rounds: items.length };
          const got = await g.ask({ tv: { ...head, stage: "write" }, seconds: g.opt("seconds", 45), phone: () => ({ ui: "text", q: item.prompt, max: 80, label: "\u5199\u5230\u5927\u5BB6\u7B11 Make them laugh" }), check: (v) => clean(v, 80) || void 0 });
          const entries = shuffle([...got].map(([pid, a]) => ({ pid, text: a.v })));
          const groups = [];
          const size = Math.max(2, Math.ceil(entries.length / 6));
          for (let k = 0; k < entries.length; k += size) groups.push(entries.slice(k, k + size));
          if (groups.length > 1 && groups.at(-1).length === 1) groups.at(-2).push(...groups.pop());
          for (const group of groups) {
            if (group.length < 2) {
              g.add(group[0].pid, 500);
              continue;
            }
            const options = group.map((e) => e.text);
            const votes = await g.ask({
              tv: { ...head, stage: "vote", options },
              seconds: 18,
              ...g.run.duel && { who: g.crowd, crowd: true },
              phone: (pid) => ({ ui: "buttons", q: "\u54EA\u4E2A\u66F4\u597D\u7B11\uFF1F Which is funnier?", options, off: group.flatMap((e, k) => e.pid === pid ? [k] : []) }),
              check: (v, pid) => {
                const k = oneOf2(group.length)(v);
                return k === void 0 || group[k].pid === pid ? void 0 : k;
              }
            });
            const counts = group.map((_, k) => [...votes.values()].filter((a) => a.v === k).length);
            const total = Math.max(1, votes.size);
            group.forEach((e, k) => g.add(e.pid, Math.round(1e3 * counts[k] / total)));
            await g.show({ ...head, stage: "reveal", options, counts, authors: group.map((e) => [e.pid]), winners: counts.flatMap((c, k) => c && c === Math.max(...counts) ? [k] : []) }, 5);
          }
        }
      },
      async mash(g) {
        const seconds = g.opt("seconds", 20);
        const gesture = g.opt("gesture", "tap");
        const redLight = g.opt("redLight", false);
        const count = new Map(g.phones.map((pid) => [pid, 0]));
        const goal = seconds * (gesture === "shake" ? 5 : 9);
        const head = { scene: "race", runner: g.opt("runner", "\u{1F6F7}"), goal, gesture };
        await g.show({ ...head, stage: "ready", progress: {} }, 4, () => ({ ui: "ready", text: gesture === "shake" ? "\u6293\u7D27\u624B\u673A Hold your phone tight" : "\u624B\u6307\u51C6\u5907 Thumbs ready", gesture }));
        let red = false, next = Date.now() + 3500, grace = 0;
        await g.stream({
          tv: { ...head, stage: "go", progress: {}, red },
          seconds,
          phone: (pid, inGame) => inGame ? { ui: "mash", gesture, red } : { ui: "look" },
          onAct: (pid, v) => {
            const n = Math.min(12, Math.max(0, Math.trunc(Number(v)) || 0));
            if (!count.has(pid) || !n) return;
            count.set(pid, red && Date.now() > grace ? Math.max(0, count.get(pid) - 3 * n) : count.get(pid) + n);
          },
          tick: (live) => {
            if (redLight && Date.now() > next) {
              red = !red;
              grace = Date.now() + 700;
              next = Date.now() + (red ? 1800 : 2500) + Math.random() * 2e3;
              live.tv.red = red;
              g.sync();
            }
            live.tv.progress = Object.fromEntries(count);
            g.tv({ t: "progress", progress: live.tv.progress });
            if (Math.max(0, ...count.values()) >= goal) live.finish();
          }
        });
        for (const [pid, n] of count) g.add(pid, n);
        g.unit = gesture === "shake" ? "shakes" : "taps";
        await g.show({ ...head, stage: "done", progress: Object.fromEntries(count) }, 4);
      },
      async react(g) {
        const rounds = Math.min(g.opt("rounds", 6), g.run.duel ? 5 : 15);
        const target = g.opt("target", "\u{1F385}");
        const decoys = g.opt("decoys", ["\u26C4", "\u{1F98C}", "\u{1F381}"]);
        for (let i = 0; i < rounds; i++) {
          const fakes = Math.floor(Math.random() * 4);
          const got = /* @__PURE__ */ new Map(), early = /* @__PURE__ */ new Set();
          let shownAt = 0;
          const head = { scene: "react", target, round: i + 1, rounds };
          const run = g.stream({
            tv: { ...head, stage: "watch", face: null },
            seconds: 20,
            phone: (pid, inGame) => inGame ? { ui: "big", text: `\u770B\u5230 ${target} \u5C31\u6309\uFF01 Tap when you see ${target}` } : { ui: "look" },
            onAct: (pid, v, live2) => {
              if (got.has(pid) || early.has(pid)) return;
              if (!shownAt) {
                early.add(pid);
                g.tell(pid, { t: "toast", text: "\u592A\u65E9\u4E86\uFF01\u8FD9\u56DE\u5408\u51FA\u5C40 Too soon!" });
                return;
              }
              got.set(pid, Date.now() - shownAt);
              if (g.present().every((p) => got.has(p) || early.has(p))) live2.finish();
            }
          });
          const live = g.room.live;
          const here = () => g.room.live === live;
          (async () => {
            await wait(1200 + Math.random() * 1500);
            for (let k = 0; k < fakes && here(); k++) {
              live.tv.face = decoys[Math.floor(Math.random() * decoys.length)];
              g.tv({ t: "face", face: live.tv.face });
              await wait(900 + Math.random() * 900);
              if (!here()) return;
              g.tv({ t: "face", face: live.tv.face = null });
              await wait(500 + Math.random() * 1500);
            }
            if (!here()) return;
            shownAt = Date.now();
            g.tv({ t: "face", face: live.tv.face = target });
            await wait(3e3);
            if (here()) live.finish();
          })();
          await run;
          const order2 = [...got].sort((a, b) => a[1] - b[1]);
          for (const [pid, ms] of order2) g.add(pid, Math.max(100, 1e3 - Math.round(ms / 2)));
          await g.show(
            { ...head, stage: "reveal", picks: [...order2.map(([pid, ms]) => ({ pid, text: `${ms} ms` })), ...[...early].map((pid) => ({ pid, text: "\u592A\u65E9 Too soon", bust: true }))] },
            5,
            (pid) => ({ ui: "verdict", good: order2[0]?.[0] === pid, text: got.has(pid) ? `${got.get(pid)} ms` : early.has(pid) ? "\u592A\u65E9 Too soon" : "\u6CA1\u6309\u5230 Missed it" })
          );
        }
      },
      async timing(g) {
        const rounds = g.opt("rounds", 4);
        const items = g.def.content?.length ? g.content(rounds) : Array.from({ length: rounds }, () => null);
        for (const [i, item] of items.entries()) {
          const min = g.opt("min", 3), max = g.opt("max", 10);
          const target = item?.seconds ?? Math.round((min + Math.random() * (max - min)) * 2) / 2;
          const head = { scene: "timing", q: item?.q ?? `\u505C\u5728 ${target} \u79D2 Stop at ${target} seconds`, target, round: i + 1, rounds: items.length };
          const got = await g.ask({
            tv: { ...head, stage: "go" },
            seconds: target + 9,
            phone: () => ({ ui: "stop", q: head.q, target }),
            check: (v) => typeof v === "number" && v > 0 && v < 12e4 ? v : void 0
          });
          const order2 = [...got].map(([pid, a]) => ({ pid, off: Math.abs(a.v - target * 1e3), v: a.v })).sort((a, b) => a.off - b.off);
          for (const o of order2) g.add(o.pid, Math.max(0, Math.round(1e3 - o.off / 3)));
          await g.show(
            { ...head, stage: "reveal", picks: order2.map((o) => ({ pid: o.pid, text: `${(o.v / 1e3).toFixed(2)} s` })) },
            7,
            (pid) => ({ ui: "verdict", good: order2[0]?.pid === pid, text: got.has(pid) ? `${(got.get(pid).v / 1e3).toFixed(2)} seconds` : "\u6CA1\u505C No stop" })
          );
        }
      },
      async spot(g) {
        const items = g.content(g.opt("rounds", 5));
        for (const [i, item] of items.entries()) {
          const options = item.options;
          const head = { scene: "spot", q: item.q, options, round: i + 1, rounds: items.length };
          const got = await g.ask({ tv: head, seconds: g.opt("seconds", 15), change: true, clock: true, phone: () => ({ ui: "buttons", q: item.q, options, keep: true }), check: oneOf2(options.length) });
          const bad = shuffle(options.map((_, k) => k)).slice(0, Math.min(options.length - 1, g.opt("bad", 1)));
          for (const [pid, a] of got) if (!bad.includes(a.v)) g.add(pid, 100);
          await g.show(
            { ...head, bad, picks: lines(g, got, (a) => ({ v: a.v })) },
            7,
            (pid) => ({ ui: "verdict", good: got.has(pid) && !bad.includes(got.get(pid).v), text: `\u4E2D\u62DB Bad spot: ${bad.map((k) => options[k]).join(", ")}` })
          );
        }
        g.unit = "points";
      },
      async imposter(g) {
        const items = g.content(g.opt("rounds", 2));
        for (const [i, item] of items.entries()) {
          const all = shuffle([...g.phones]);
          const odd = new Set(all.slice(0, Math.max(1, Math.round(all.length / 7))));
          const head = { scene: "imposter", count: odd.size, round: i + 1, rounds: items.length };
          const secret = (pid) => ({ ui: "secret", label: "\u4F60\u7684\u8BCD Your secret word", text: odd.has(pid) ? item.other : item.word });
          await g.show({ ...head, stage: "talk", order: all }, g.opt("talkSeconds", 90), (pid) => all.includes(pid) ? secret(pid) : { ui: "look" });
          const people = all.filter((pid) => g.players.includes(pid));
          const options = people.map((pid) => g.name(pid));
          const got = await g.ask({
            tv: { ...head, stage: "vote" },
            who: people,
            seconds: 25,
            phone: (pid) => ({ ui: "buttons", q: "\u8C01\u7684\u8BCD\u4E0D\u4E00\u6837\uFF1F Who has a different word?", options, nominees: people, off: [people.indexOf(pid)] }),
            check: (v, pid) => {
              const k = oneOf2(people.length)(v);
              return k === void 0 || people[k] === pid ? void 0 : k;
            }
          });
          const votesFor = (pid) => [...got.values()].filter((a) => people[a.v] === pid).length;
          for (const [pid, a] of got) if (!odd.has(pid) && odd.has(people[a.v])) g.add(pid, 1e3);
          for (const pid of odd) g.add(pid, Math.max(0, 1200 - 300 * votesFor(pid)));
          await g.show(
            { ...head, stage: "reveal", word: item.word, other: item.other, odd: [...odd], picks: people.map((pid) => ({ pid, text: `${votesFor(pid)}` })) },
            10,
            (pid) => ({ ui: "verdict", good: odd.has(pid) ? votesFor(pid) < 2 : odd.has(people[got.get(pid)?.v]), text: `\u53E6\u4E00\u4E2A\u8BCD The other word: ${item.other}` })
          );
        }
      },
      async hot(g) {
        const rounds = g.opt("rounds", 4);
        const item = g.opt("item", "\u{1F36E}");
        const burnt = new Map(g.phones.map((pid) => [pid, 0]));
        for (let i = 0; i < rounds; i++) {
          const order2 = shuffle([...g.present()]);
          if (order2.length < 2) return;
          const holders = new Set(order2.slice(0, Math.max(1, Math.floor(order2.length / 6))));
          const head = { scene: "hot", item, round: i + 1, rounds };
          await g.stream({
            tv: { ...head, stage: "go", holders: [...holders] },
            seconds: g.opt("min", 8) + Math.random() * (g.opt("max", 20) - g.opt("min", 8)),
            phone: (pid, inGame) => !inGame ? { ui: "look" } : holders.has(pid) ? { ui: "big", text: `\u5FEB\u4F20 ${item} Pass it!`, hot: true } : { ui: "calm", text: "\u6682\u65F6\u5B89\u5168 Safe for now" },
            onAct: (pid, v, live) => {
              if (!holders.has(pid)) return;
              const free = g.present().filter((p) => !holders.has(p));
              if (!free.length) return;
              holders.delete(pid);
              holders.add(free[Math.floor(Math.random() * free.length)]);
              live.tv.holders = [...holders];
              g.room.sync();
            }
          });
          for (const pid of holders) burnt.set(pid, (burnt.get(pid) ?? 0) + 1);
          for (const pid of g.phones) if (!holders.has(pid)) g.add(pid, 100);
          await g.show({ ...head, stage: "boom", holders: [...holders] }, 5, (pid) => ({ ui: "verdict", good: !holders.has(pid), text: holders.has(pid) ? "\u5728\u4F60\u624B\u4E0A\u7206\u4E86 It blew up on you" : "\u5B89\u5168 You're safe" }));
        }
      },
      async room(g) {
        const rounds = g.opt("rounds", 1);
        const performer = g.opt("performer", false);
        const words = performer ? g.content(rounds) : [];
        const stars = shuffle([...g.phones]);
        for (let i = 0; i < rounds; i++) {
          const star = performer ? stars[i % stars.length] : null;
          const word = words[i % Math.max(1, words.length)];
          const head = { scene: "room", rules: g.def.rules, needs: g.opt("needs", []), star, round: i + 1, rounds };
          await g.show({ ...head, stage: "ready" }, 60, (pid) => pid === star ? { ui: "secret", label: "\u53EA\u6709\u4F60\u770B\u5F97\u5230 Only you can see this", text: word?.word ?? word } : { ui: "look" });
          await g.show({ ...head, stage: "go" }, g.opt("seconds", 60), (pid) => pid === star ? { ui: "secret", label: "\u6F14\u51FA\u6765 Act it out", text: word?.word ?? word } : { ui: "look" });
          const people = g.players;
          if (g.opt("judge", "host") === "vote" && !(g.run.duel && !g.crowd.length)) {
            const options = people.map((pid) => g.name(pid));
            const got = await g.ask({
              tv: { ...head, stage: "vote" },
              seconds: 25,
              ...g.run.duel && { who: g.crowd, crowd: true },
              phone: (pid) => ({ ui: "buttons", q: "\u8C01\u8D62\u4E86\uFF1F Who won that?", options, nominees: people, off: [people.indexOf(pid)] }),
              check: (v, pid) => {
                const k = oneOf2(people.length)(v);
                return k === void 0 || people[k] === pid ? void 0 : k;
              }
            });
            for (const a of got.values()) g.add(people[a.v], 100);
          } else {
            const winners = /* @__PURE__ */ new Set();
            const wait2 = g.room.step({ screen: "play", tv: { ...head, stage: "judge", winners: [] }, phone: () => ({ ui: "look" }), judge: { people, winners: [] } }, 180, (pid, v) => {
              if (pid !== "host") return;
              if (v === "done") return live.finish();
              if (!people.includes(v)) return;
              if (winners.has(v)) winners.delete(v);
              else winners.add(v);
              live.tv.winners = live.judge.winners = [...winners];
              g.sync();
            });
            const live = g.room.live;
            await wait2;
            for (const pid of winners) g.add(pid, 100);
          }
        }
      }
    };
  }
});

// src/scoring.js
function rankGame(rows) {
  const better = (a, b) => b.raw - a.raw || (a.ms ?? 0) - (b.ms ?? 0);
  const sorted = [...rows].sort(better);
  const allTied = sorted.length > 1 && better(sorted[0], sorted.at(-1)) === 0;
  return sorted.map((r) => {
    const rank = sorted.findIndex((o) => better(o, r) === 0) + 1;
    return { ...r, rank, place: r.raw > 0 && rank <= 3 && !allTied ? rank : null };
  });
}
function order(list2, compare, scored) {
  const sorted = list2.sort((a, b) => scored(b) - scored(a) || compare(a, b));
  let rank = 0;
  sorted.forEach((x, i) => {
    if (!i || compare(sorted[i - 1], x) !== 0) rank = i + 1;
    x.rank = scored(x) ? rank : null;
  });
  return sorted;
}
function medals(s, entries) {
  const t = new Map(Object.keys(s.players).map((pid) => [pid, { pid, first: 0, second: 0, third: 0, games: 0 }]));
  for (const e of entries) {
    if (e.kind === "group") {
      for (const pid of e.players) if (t.has(pid)) t.get(pid).games++;
      for (const [pid, place] of Object.entries(e.places)) if (t.has(pid)) t.get(pid)[KEYS[place]] += e.times;
    } else if (e.kind === "fix" && t.has(e.pid)) {
      const x = t.get(e.pid), k = KEYS[e.place];
      x[k] = Math.max(0, x[k] + e.by);
    }
  }
  return order([...t.values()], (a, b) => b.first - a.first || b.second - a.second || b.third - a.third, (x) => x.first + x.second + x.third > 0 ? 1 : 0);
}
function standings(s) {
  const all = log(s);
  const last2 = all.findLastIndex((e) => e.kind === "group");
  const before = new Map(last2 < 0 ? [] : medals(s, all.slice(0, last2)).map((x) => [x.pid, x.rank]));
  return medals(s, all).map((x) => ({ ...x, was: before.get(x.pid) ?? null }));
}
function duelBoard(s) {
  const t = new Map(Object.keys(s.players).map((pid) => [pid, { pid, won: 0, lost: 0, drawn: 0, streak: 0 }]));
  for (const e of log(s)) {
    if (e.kind !== "duel") continue;
    for (const pid of [e.a, e.b]) {
      const x = t.get(pid);
      if (!x) continue;
      if (e.winner === null) {
        x.drawn++;
        x.streak = 0;
      } else if (e.winner === pid) {
        x.won++;
        x.streak++;
      } else {
        x.lost++;
        x.streak = 0;
      }
    }
  }
  return order([...t.values()], (a, b) => b.won - a.won || a.lost - b.lost, (x) => x.won + x.lost + x.drawn > 0 ? 1 : 0);
}
function headToHead(s, a, b) {
  const out = { a, b, wins: [0, 0], draws: 0 };
  for (const e of log(s)) {
    if (e.kind !== "duel" || !(e.a === a && e.b === b || e.a === b && e.b === a)) continue;
    if (e.winner === null) out.draws++;
    else out.wins[e.winner === a ? 0 : 1]++;
  }
  return out;
}
function rivalries(s) {
  const pairs = /* @__PURE__ */ new Map();
  for (const e of log(s)) {
    if (e.kind !== "duel" || !s.players[e.a] || !s.players[e.b]) continue;
    const [a, b] = [e.a, e.b].sort();
    if (!pairs.has(a + " " + b)) pairs.set(a + " " + b, headToHead(s, a, b));
  }
  const total = (r) => r.wins[0] + r.wins[1] + r.draws;
  return [...pairs.values()].map((r) => r.wins[1] > r.wins[0] ? { ...r, a: r.b, b: r.a, wins: [r.wins[1], r.wins[0]] } : r).sort((x, y) => total(y) - total(x));
}
function history(s, pid, max = 30) {
  const out = [];
  for (const e of log(s)) {
    if (e.kind === "group" && e.players.includes(pid)) out.push({ kind: "group", game: e.game, at: e.at, place: e.places[pid] ?? null, of: e.players.length, times: e.times });
    if (e.kind === "duel" && (e.a === pid || e.b === pid)) out.push({
      kind: "duel",
      game: e.game,
      at: e.at,
      vs: e.a === pid ? e.b : e.a,
      result: e.winner === null ? "draw" : e.winner === pid ? "won" : "lost",
      score: e.a === pid ? e.score : [...e.score].reverse()
    });
  }
  return out.reverse().slice(0, max);
}
function openDuels(s, now = Date.now()) {
  return s.duels = (s.duels ?? []).filter((d) => s.players[d.from] && s.players[d.to] && (d.status === "ready" || now - d.at < ASK_MS));
}
function challenge(s, from, to, { game = null, bestOf = 1, ready = false } = {}) {
  const open2 = openDuels(s);
  if (from === to || !s.players[from] || !s.players[to]) return null;
  if (open2.some((d2) => d2.from === from && d2.to === to || d2.from === to && d2.to === from)) return null;
  if (!ready && open2.some((d2) => d2.from === from)) return null;
  s.nextDuel = (s.nextDuel ?? 0) + 1;
  const d = { id: "d" + s.nextDuel, from, to, game, bestOf: [1, 3, 5].includes(bestOf) ? bestOf : 1, status: ready || s.players[to].noPhone ? "ready" : "asked", at: Date.now() };
  open2.push(d);
  return d;
}
function answerDuel(s, id, pid, yes) {
  const d = openDuels(s).find((x) => x.id === id && x.to === pid && x.status === "asked");
  if (!d) return null;
  if (yes) d.status = "ready";
  else dropDuel(s, id);
  return d;
}
function awards(s) {
  const main = standings(s), duel = duelBoard(s), out = [];
  const give = (title, titleZh, icon, list2, note) => {
    for (const x of list2.slice(0, 3)) out.push({ title, titleZh, icon, pid: x.pid, ...note(x) });
  };
  const most = (list2, k) => {
    const top = Math.max(0, ...list2.map((x) => x[k]));
    return top ? list2.filter((x) => x[k] === top) : [];
  };
  give("Christmas Champion", "\u5723\u8BDE\u603B\u51A0\u519B", "\u{1F3C6}", main.filter((x) => x.rank === 1), (x) => ({ note: `${x.first} \xD7 1st place`, noteZh: `${x.first} \u6B21\u7B2C\u4E00\u540D` }));
  give("One-on-One Champion", "\u5355\u6311\u738B", "\u2694\uFE0F", duel.filter((x) => x.rank === 1 && x.won), (x) => ({ note: `${x.won} won, ${x.lost} lost`, noteZh: `${x.won} \u80DC ${x.lost} \u8D1F` }));
  const second = most(main, "second").filter((x) => x.rank !== 1);
  if (second[0]?.second > 1) give("So Close!", "\u5343\u5E74\u8001\u4E8C", "\u{1F948}", second, (x) => ({ note: `${x.second} \xD7 2nd place`, noteZh: `${x.second} \u6B21\u7B2C\u4E8C\u540D` }));
  give("Never Sat Down", "\u5168\u52E4\u5956", "\u{1F389}", most(main, "games"), (x) => ({ note: `${x.games} games`, noteZh: `\u73A9\u4E86 ${x.games} \u573A` }));
  const rival = rivalries(s)[0];
  if (rival && rival.wins[0] + rival.wins[1] + rival.draws > 1) out.push({ title: "Best Rivals", titleZh: "\u6700\u4F73\u5BF9\u624B", icon: "\u{1F525}", pid: rival.a, pid2: rival.b, note: rival.wins.join(" : "), noteZh: rival.wins.join(" : ") });
  return out;
}
var ASK_MS, KEYS, log, add, recordGroup, recordDuel, recordFix, undoLast, resetScores, topTargets, dropDuel;
var init_scoring = __esm({
  "src/scoring.js"() {
    ASK_MS = 5 * 60 * 1e3;
    KEYS = { 1: "first", 2: "second", 3: "third" };
    log = (s) => s.log ??= [];
    add = (s, entry) => {
      const e = { id: (log(s).at(-1)?.id ?? 0) + 1, at: Date.now(), ...entry };
      s.log.push(e);
      return e;
    };
    recordGroup = (s, game, ranked, times = 1) => add(s, {
      kind: "group",
      game,
      times,
      players: ranked.map((r) => r.pid),
      places: Object.fromEntries(ranked.filter((r) => r.place).map((r) => [r.pid, r.place]))
    });
    recordDuel = (s, game, a, b, score, winner) => add(s, { kind: "duel", game, a, b, score, winner });
    recordFix = (s, pid, place, by) => add(s, { kind: "fix", pid, place, by });
    undoLast = (s) => log(s).pop();
    resetScores = (s) => {
      s.log = [];
      s.duels = [];
    };
    topTargets = (s, pid) => standings(s).filter((x) => x.pid !== pid && x.rank && x.rank <= 2).map((x) => x.pid);
    dropDuel = (s, id) => {
      s.duels = openDuels(s).filter((d) => d.id !== id);
    };
  }
});

// public/suggest.js
function similarity(a, b) {
  if (a.id === b.id) return 0;
  const x = useful(a), y = new Set(useful(b)), shared = x.filter((t) => y.has(t)).length, all = (/* @__PURE__ */ new Set([...x, ...y])).size;
  const score = (a.cat && a.cat === b.cat ? 0.5 : 0) + (all ? 0.35 * shared / all : 0) + (a.type === b.type ? 0.15 : 0);
  return !!a.duel === !!b.duel ? score : score * 0.6;
}
function suggestions({ all, pool, played, loves, gap = 2, enough = 1, limit = 3 }) {
  const byId = new Map(all.map((g) => [g.id, g])), done = new Set(played), justPlayed = byId.get(played.at(-1));
  const sources = Object.entries(loves ?? {}).map(([id, who]) => {
    const g = byId.get(id), at = played.lastIndexOf(id), since = played.length - 1 - at;
    if (!g || at < 0 || since < gap || who.length < enough) return null;
    const had = played.slice(at + 1).filter((p) => byId.has(p) && similarity(g, byId.get(p)) >= 0.5).length;
    return { g, weight: Math.sqrt(who.length) * 0.5 ** had / (1 + since / 12) };
  }).filter(Boolean);
  const found = [];
  for (const g of pool) {
    if (done.has(g.id) || justPlayed?.cat && g.cat === justPlayed.cat) continue;
    let best = null;
    for (const s of sources) {
      const alike = similarity(s.g, g), score = alike * s.weight;
      if (alike >= 0.35 && (!best || score > best.score)) best = { id: g.id, because: s.g.id, score };
    }
    if (best) found.push({ ...best, score: best.score * (0.8 + 0.4 * chance(g.id + played.length)) });
  }
  found.sort((a, b) => b.score - a.score);
  const first = [], rest = [], used = /* @__PURE__ */ new Set();
  for (const f of found) (used.has(f.because) ? rest : (used.add(f.because), first)).push(f);
  return [...first, ...rest].slice(0, limit).map(({ id, because }) => ({ id, because }));
}
var PLAIN, useful, chance;
var init_suggest = __esm({
  "public/suggest.js"() {
    PLAIN = /* @__PURE__ */ new Set(["seated", "duel", "adults"]);
    useful = (g) => (g.tags ?? []).filter((t) => !PLAIN.has(t));
    chance = (text2) => {
      let n = 2166136261;
      for (const c of text2) n = Math.imul(n ^ c.codePointAt(0), 16777619);
      return ((n ^ n >>> 15) >>> 0) / 2 ** 32;
    };
  }
});

// src/room.js
var PLAYABLE, card, CATALOG, TWO_PLAYER_TYPES, text, list, QUESTION, between, Aborted, Room, Game;
var init_room = __esm({
  "src/room.js"() {
    init_games();
    init_character_ids();
    init_types();
    init_util();
    init_scoring();
    init_suggest();
    PLAYABLE = games_default.filter((g) => TYPES[g.type]);
    card = (g) => ({
      id: g.id,
      name: g.name,
      nameZh: g.nameZh,
      icon: g.icon,
      tagline: g.tagline,
      taglineZh: g.taglineZh,
      rules: g.rules ?? [],
      rulesZh: g.rulesZh,
      type: g.type,
      tags: g.tags ?? [],
      minPlayers: g.minPlayers ?? 1,
      duel: !!g.duel,
      cat: g.cat,
      minutes: g.minutes
    });
    CATALOG = PLAYABLE.map(card);
    TWO_PLAYER_TYPES = ["mash", "choice", "guess", "number", "react", "timing"];
    text = (v, max = 160) => clean(v, max);
    list = (v, max) => Array.isArray(v) ? v.map((x) => text(x, 60)).filter(Boolean).slice(0, max) : [];
    QUESTION = {
      choice: (m) => {
        const options = list(m.options, 4), q = text(m.q);
        return q && options.length >= 2 ? { q, options, answer: 0 } : null;
      },
      guess: (m) => {
        const prompt = text(m.q), answers = list(m.options, 6);
        return prompt && answers.length ? { prompt, answers, hints: [] } : null;
      },
      number: (m) => {
        const q = text(m.q), answer = Number(m.answer);
        return q && m.answer !== "" && Number.isFinite(answer) ? { q, answer, unit: text(m.unit, 20) } : null;
      },
      bluff: (m) => {
        const q = text(m.q), truth = text(m.answer, 40);
        return q && truth ? { q, truth } : null;
      },
      draw: (m) => text(m.q, 40) || null,
      vote: (m) => {
        const q = text(m.q), options = list(m.options, 4);
        return q ? options.length >= 2 ? { q, options } : { q } : null;
      },
      caption: (m) => {
        const prompt = text(m.q);
        return prompt ? { prompt } : null;
      },
      imposter: (m) => {
        const word = text(m.q, 40), other = text(m.answer, 40);
        return word && other ? { word, other } : null;
      }
    };
    between = (v, lo, hi) => {
      const n = Math.round(Number(v));
      return Number.isFinite(n) && n > 0 ? Math.min(hi, Math.max(lo, n)) : void 0;
    };
    Aborted = class extends Error {
    };
    Room = class {
      constructor(ctx, env2) {
        if (env2?.LOG_WAKE) console.log("room awake");
        this.ctx = ctx;
        this.sockets = /* @__PURE__ */ new Map();
        this.s = null;
        this.live = null;
        this.run = null;
        this.stepNo = Math.floor(Date.now() / 1e3);
        ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"t":"ping"}', '{"t":"pong"}'));
        ctx.blockConcurrencyWhile(async () => {
          this.s = await ctx.storage.get("state") ?? this.fresh();
          for (const ws of ctx.getWebSockets()) this.sockets.set(ws, ws.deserializeAttachment() ?? { role: null });
          this.live = this.s.view ?? null;
        });
      }
      fresh() {
        return { tvKey: null, players: {}, hostId: null, family: true, played: [], used: {}, custom: {}, nextId: 1, log: [], duels: [] };
      }
      save() {
        this.ctx.storage.put("state", this.s);
      }
      async fetch() {
        const [client, server2] = Object.values(new WebSocketPair());
        this.ctx.acceptWebSocket(server2);
        this.mark(server2, { role: null });
        return new Response(null, { status: 101, webSocket: client });
      }
      // Between games the room sleeps while everyone stays connected, and any message wakes it. A sleeping room
      // forgets everything outside `this.s` and the note kept on each connection, and costs nothing.
      webSocketMessage(ws, data) {
        try {
          this.onMessage(ws, JSON.parse(String(data).slice(0, 2e4)));
        } catch (err) {
          console.error("message failed", err);
        }
      }
      webSocketClose(ws) {
        const c = this.sockets.get(ws);
        if (!this.sockets.delete(ws)) return;
        const p = this.s.players[c.pid];
        if (p && !this.online(p.id)) {
          p.seen = Date.now();
          this.save();
        }
        this.syncSoon();
      }
      webSocketError(ws) {
        this.webSocketClose(ws);
      }
      /** Changes what we know about a connection, and keeps it for when the room wakes up. */
      mark(ws, changes) {
        const c = { ...this.sockets.get(ws), ...changes };
        this.sockets.set(ws, c);
        try {
          ws.serializeAttachment(c);
        } catch {
        }
        return c;
      }
      // ---------- connections ----------
      send(ws, msg) {
        try {
          ws.send(JSON.stringify(msg));
        } catch {
          this.sockets.delete(ws);
        }
      }
      toTV(msg) {
        for (const [ws, c] of this.sockets) if (c.role === "tv") this.send(ws, msg);
      }
      toPlayer(pid, msg) {
        for (const [ws, c] of this.sockets) if (c.pid === pid) this.send(ws, msg);
      }
      online(pid) {
        for (const c of this.sockets.values()) if (c.pid === pid) return true;
        return false;
      }
      playerBySecret(secret) {
        return secret && Object.values(this.s.players).find((p) => p.secret === secret);
      }
      onMessage(ws, m) {
        const c = this.sockets.get(ws);
        if (!c || !m || typeof m.t !== "string") return;
        if (m.t === "ping") return this.send(ws, { t: "pong" });
        if (m.t === "tv") {
          if (!this.s.tvKey) {
            this.s.tvKey = String(m.key).slice(0, 64);
            this.save();
          }
          if (m.key !== this.s.tvKey) return this.send(ws, { t: "denied" });
          this.mark(ws, { role: "tv" });
          return this.sync();
        }
        if (m.t === "tvAsk") {
          if (!this.s.tvKey) return this.send(ws, { t: "noroom" });
          this.mark(ws, { asking: true });
          this.send(ws, { t: "waiting" });
          return this.sync();
        }
        if (m.t === "hello") {
          if (!this.s.tvKey) return this.send(ws, { t: "noroom" });
          this.mark(ws, { role: "phone", pid: this.playerBySecret(m.secret)?.id });
          return this.sync();
        }
        if (m.t === "join" && c.role === "phone") return this.join(ws, c, m);
        if (m.t === "host") {
          if (c.role === "tv" || c.pid && c.pid === this.s.hostId) this.hostCommand(m);
          return;
        }
        if (!c.pid || !this.s.players[c.pid]) return;
        if (m.t === "edit") return this.editProfile(c.pid, m);
        if (m.t === "in") return this.signup(c.pid, m.on !== false);
        if (m.t === "pick") return this.pickVote(c.pid, m.id);
        if (m.t === "emote" || m.t === "cheer") return this.emote(c.pid, m);
        if (m.t === "wish") return this.wish(c.pid, m.id);
        if (m.t === "love") return this.love(c.pid, m.id, m.on !== false);
        if (m.t === "challenge") return this.challenge(c.pid, m);
        if (m.t === "answer") return this.answerChallenge(c.pid, m);
        if (m.t === "act") return this.live?.onAct?.(c.pid, m.v, m.step);
      }
      freeCharacter(want, exceptPid) {
        const taken = new Set(Object.values(this.s.players).filter((p) => p.id !== exceptPid).map((p) => p.char));
        if (character_ids_default.includes(want) && !taken.has(want)) return want;
        const free = character_ids_default.filter((id) => !taken.has(id));
        return free.length ? shuffle(free)[0] : character_ids_default[0];
      }
      join(ws, c, m) {
        if (c.pid) return this.sync();
        const name = clean(m.name, 14);
        const secret = String(m.secret ?? "").slice(0, 64);
        if (!name || secret.length < 16) return this.send(ws, { t: "error", text: "\u5148\u5199\u540D\u5B57 Type a name first" });
        const same = Object.values(this.s.players).find((p) => p.name.toLowerCase() === name.toLowerCase());
        if (same && (this.online(same.id) || !m.reclaim)) {
          return this.send(ws, { t: "nametaken", name: same.name, char: same.char, canReclaim: !this.online(same.id) });
        }
        if (same) {
          same.secret = secret;
          this.mark(ws, { pid: same.id });
        } else {
          const p = this.addPlayer(name, m.char, secret);
          this.mark(ws, { pid: p.id });
          if (!this.s.hostId) this.s.hostId = p.id;
        }
        this.save();
        this.sync();
      }
      addPlayer(name, char, secret) {
        const id = "p" + this.s.nextId++;
        return this.s.players[id] = { id, secret, name, char: this.freeCharacter(char), noPhone: !secret };
      }
      editProfile(pid, m) {
        const p = this.s.players[pid];
        const name = clean(m.name, 14);
        const clash = Object.values(this.s.players).some((o) => o.id !== pid && o.name.toLowerCase() === name.toLowerCase());
        if (name && !clash) p.name = name;
        if (m.char) p.char = this.freeCharacter(m.char, pid);
        this.save();
        this.sync();
      }
      /** A guest's character acts on the TV. `to` aims it at someone. Too many too fast are dropped. */
      emote(pid, m) {
        if (this.s.emotes === false) return;
        const cheer = m.t === "cheer", now = Date.now(), last2 = this.emoted ??= /* @__PURE__ */ new Map(), key = `${m.t}/${pid}`;
        if (cheer ? ![0, 1, 2, 3].includes(m.v) : !/^[a-z-]{2,20}$/.test(m.v)) return;
        if (now - (last2.get(key) ?? 0) < (cheer ? 400 : 1200)) return;
        last2.set(key, now);
        this.toTV({ t: m.t, pid, v: m.v, to: typeof m.to === "string" && Object.hasOwn(this.s.players, m.to) ? m.to : void 0 });
      }
      /** A guest asks for a game, or takes it back. The host sees the hearts. */
      wish(pid, id) {
        if (!PLAYABLE.some((g) => g.id === id)) return;
        const all = this.s.wishes ??= {}, w = all[id] ??= [], i = w.indexOf(pid);
        if (i < 0) w.push(pid);
        else w.splice(i, 1);
        if (!w.length) delete all[id];
        this.save();
        this.syncSoon();
      }
      /** A heart for a game that was played tonight, from anyone, also those who only watched. */
      love(pid, id, on) {
        if (!this.s.played.includes(id)) return;
        const all = this.s.loves ??= {}, rest = (all[id] ?? []).filter((x) => x !== pid);
        if (on) rest.push(pid);
        if (rest.length) all[id] = rest;
        else delete all[id];
        this.save();
        this.syncSoon();
      }
      /** Games like the loved ones, once a few others have been played in between. In a crowd one heart is not enough. */
      suggest() {
        const { loves = {}, played, queue = [], custom, family } = this.s, crowd = Object.keys(this.s.players).length;
        const key = JSON.stringify([loves, played.length, queue, family, crowd, Object.keys(custom).filter((id) => custom[id].off)]);
        if (this.suggested?.key !== key) this.suggested = { key, list: suggestions({ all: CATALOG, pool: this.catalog().filter((g) => !g.duel && !queue.includes(g.id) && g.minPlayers <= crowd), played, loves, enough: crowd > 3 ? 2 : 1 }) };
        return this.suggested.list;
      }
      // ---------- host ----------
      hostCommand(m) {
        const p = this.s.players[m.pid];
        switch (m.cmd) {
          case "start":
            return this.startGame(m.game);
          case "ballot":
            return this.startBallot();
          case "next":
            return this.live?.skip?.();
          case "pause":
            return this.togglePause();
          case "hide":
            if (this.live) {
              this.live.hidden = !this.live.hidden;
              this.sync();
            }
            return;
          case "stop":
            return this.stopGame();
          case "more": {
            const l = this.live;
            if (l?.deadline && l.arm) {
              l.deadline += 15e3;
              l.seconds += 15;
              if (!l.pausedAt) l.arm();
              this.sync();
            }
            return;
          }
          case "queue":
          case "queueUp": {
            const q = this.s.queue ??= [], i = q.indexOf(m.game);
            if (m.cmd === "queueUp") {
              if (i > 0) [q[i - 1], q[i]] = [q[i], q[i - 1]];
            } else if (i >= 0) q.splice(i, 1);
            else if (PLAYABLE.some((g) => g.id === m.game && !g.duel)) q.push(m.game);
            break;
          }
          case "tvAnswer":
            for (const [ws, c] of this.sockets) if (c.asking) {
              this.mark(ws, { asking: false });
              this.send(ws, m.yes ? { t: "tvKey", key: this.s.tvKey } : { t: "denied" });
            }
            return this.sync();
          case "double":
            this.s.double = !this.s.double;
            break;
          case "emotes":
            this.s.emotes = this.s.emotes === false;
            break;
          case "family":
            this.s.family = !this.s.family;
            break;
          case "board":
            if (!this.run) this.show({ screen: "board" });
            break;
          case "awards":
            if (!this.run) this.show({ screen: "awards", awards: this.awards() });
            break;
          case "lobby":
            if (!this.run) this.show(null);
            break;
          case "custom": {
            if (!PLAYABLE.some((g) => g.id === m.game)) return;
            const c = this.s.custom[m.game] ??= {};
            if ("rounds" in m) c.rounds = between(m.rounds, 1, 15);
            if ("seconds" in m) c.seconds = between(m.seconds, 5, 300);
            if ("off" in m) c.off = !!m.off;
            if ("onlyMine" in m) c.onlyMine = !!m.onlyMine;
            break;
          }
          case "addQuestion": {
            const def = PLAYABLE.find((g) => g.id === m.game);
            const item = def && QUESTION[def.type]?.(m);
            if (!item) return this.toHost({ t: "toast", text: "\u5148\u586B\u597D\u9898\u76EE\u548C\u7B54\u6848 Fill in the question and its answers first" });
            const c = this.s.custom[def.id] ??= {};
            if ((c.extra ??= []).length >= 60) return;
            c.extra.push(item);
            this.s.used[def.id] = [];
            this.toHost({ t: "toast", text: "\u52A0\u597D\u4E86 Added" });
            break;
          }
          case "deleteQuestion":
            this.s.custom[m.game]?.extra?.splice(m.index, 1);
            this.s.used[m.game] = [];
            break;
          case "judge":
            return this.live?.onAct?.("host", m.v);
          case "in":
            return p && this.signup(p.id, m.on !== false);
          case "host":
            if (p && !p.noPhone) this.s.hostId = p.id;
            break;
          case "medal":
            if (p && [1, 2, 3].includes(m.place) && Math.abs(m.by) === 1) recordFix(this.s, p.id, m.place, m.by);
            break;
          case "undo":
            if (!this.run) undoLast(this.s);
            break;
          case "duel": {
            for (const o of openDuels(this.s)) if ([o.from, o.to].includes(m.a) && [o.from, o.to].includes(m.b)) dropDuel(this.s, o.id);
            const d = challenge(this.s, m.a, m.b, { game: this.duelGame(m.game), bestOf: m.bestOf, ready: true });
            if (!d) return this.toHost({ t: "toast", text: "\u4ED6\u4EEC\u5DF2\u7ECF\u6709\u4E00\u573A\u6311\u6218\u5728\u7B49 Those two already have a challenge waiting" });
            if (!this.run) return this.startDuel(d.id);
            break;
          }
          case "duelStart":
            return this.startDuel(m.id);
          case "duelDrop":
            dropDuel(this.s, m.id);
            break;
          case "duelBoard":
            if (!this.run) this.show({ screen: "duelboard" });
            break;
          case "add": {
            const name = clean(m.name, 14);
            if (name && !Object.values(this.s.players).some((o) => o.name.toLowerCase() === name.toLowerCase())) this.addPlayer(name);
            break;
          }
          case "remove":
            if (p) this.removePlayer(p.id);
            break;
          case "resetScores":
            resetScores(this.s);
            this.s.played = [];
            this.s.loves = {};
            break;
          case "deleteParty":
            this.stopGame();
            this.s = { ...this.fresh(), tvKey: this.s.tvKey };
            for (const ws of this.sockets.keys()) this.mark(ws, { pid: void 0 });
            break;
          default:
            return;
        }
        this.save();
        this.sync();
      }
      removePlayer(pid) {
        if (this.run?.duel && this.run.players.has(pid)) this.stopGame();
        delete this.s.players[pid];
        for (const [id, who] of Object.entries(this.s.loves ?? {})) if (who.includes(pid)) {
          const rest = who.filter((x) => x !== pid);
          if (rest.length) this.s.loves[id] = rest;
          else delete this.s.loves[id];
        }
        this.run?.players.delete(pid);
        for (const [ws, c] of this.sockets) if (c.pid === pid) this.mark(ws, { pid: void 0 });
        if (this.s.hostId === pid) this.s.hostId = Object.values(this.s.players).find((q) => !q.noPhone && this.online(q.id))?.id ?? null;
        this.live?.check?.();
      }
      // ---------- running a game ----------
      catalog() {
        return this.allowed().filter((g) => !g.duel);
      }
      duelCatalog() {
        const all = this.allowed(), own = all.filter((g) => g.duel);
        return own.length ? own : all.filter((g) => TWO_PLAYER_TYPES.includes(g.type) && g.minPlayers <= 2);
      }
      allowed() {
        return CATALOG.filter((g) => !this.s.custom[g.id]?.off && !(this.s.family && g.tags.includes("adults")));
      }
      /** A game with the host's own rounds, timing and questions applied. */
      customised(def) {
        const c = this.s.custom[def.id];
        if (!c) return def;
        const options = { ...def.options };
        if (c.rounds) options.rounds = c.rounds;
        if (c.seconds) options[def.type === "imposter" ? "talkSeconds" : "seconds"] = c.seconds;
        const extra = (c.extra ?? []).map((item) => typeof item === "string" ? { word: item, mine: true } : { ...item, mine: true });
        return { ...def, options, content: c.onlyMine && extra.length ? extra : [...extra, ...def.content ?? []] };
      }
      toHost(msg) {
        this.toTV(msg);
        if (this.s.hostId) this.toPlayer(this.s.hostId, msg);
      }
      async startBallot() {
        if (this.run) return;
        const recent = new Set(this.s.played.slice(-10));
        const pool = this.catalog();
        const fresh = pool.filter((g) => !recent.has(g.id));
        const idea = this.suggest()[0], liked = idea && pool.find((g) => g.id === idea.id);
        const others = shuffle((fresh.length >= 3 ? fresh : pool).filter((g) => g !== liked)).slice(0, liked ? 2 : 3);
        const choices = liked ? shuffle([...others, { ...liked, because: idea.because }]) : others;
        const votes = /* @__PURE__ */ new Map();
        await this.guard(async () => {
          await this.step({ screen: "ballot", choices, votes: {} }, 20, (pid, v) => {
            if (!choices.some((g) => g.id === v)) return;
            votes.set(pid, v);
            this.live.votes = Object.fromEntries(votes);
            this.syncSoon();
          });
          const count = (g) => [...votes.values()].filter((v) => v === g.id).length;
          const winner = shuffle([...choices]).sort((a, b) => count(b) - count(a))[0];
          return () => this.startGame(winner.id);
        });
      }
      pickVote(pid, id) {
        if (this.live?.screen === "ballot") this.live.onAct(pid, id);
      }
      signup(pid, on) {
        if (this.live?.screen !== "signup" || !this.s.players[pid]) return;
        if (on) this.run.players.add(pid);
        else this.run.players.delete(pid);
        this.syncSoon();
      }
      /** What the TV shows between games. */
      show(view) {
        this.live = this.s.view = view;
        this.save();
      }
      /** Runs a scripted sequence; the host can stop it at any point. */
      async guard(script) {
        const run = { players: /* @__PURE__ */ new Set(), stopped: false };
        this.run = run;
        this.s.view = null;
        let empty = 0;
        const awake = setInterval(() => {
          empty = this.sockets.size ? 0 : empty + 1;
          if (empty >= 15 || Date.now() - (this.live?.pausedAt ?? Date.now()) > 3 * 36e5) this.stopGame();
        }, 2e4);
        let after;
        try {
          after = await script(run);
        } catch (err) {
          if (!(err instanceof Aborted)) {
            console.error("game failed", err);
            this.toTV({ t: "toast", text: "\u6E38\u620F\u51FA\u4E86\u70B9\u95EE\u9898\uFF0C\u5206\u6570\u6CA1\u4E8B That game hit a snag. Scores are safe." });
          }
        }
        clearInterval(awake);
        if (this.run === run) {
          this.run = null;
          this.live = null;
        }
        after?.();
        this.sync();
      }
      stopGame() {
        if (!this.run) {
          this.show(null);
          return this.sync();
        }
        this.run.stopped = true;
        this.live?.abort?.();
      }
      startGame(id) {
        if (this.run) return;
        const base = this.catalog().find((g) => g.id === id) && PLAYABLE.find((g) => g.id === id);
        if (!base) return;
        const def = this.customised(base);
        this.s.queue = (this.s.queue ?? []).filter((x) => x !== id);
        if (this.s.wishes) delete this.s.wishes[id];
        return this.guard(async (run) => {
          const info = card(def);
          run.def = def;
          for (let tries = 1; ; tries++) {
            await this.step({ screen: "signup", game: info }, 25);
            if (run.players.size >= info.minPlayers) break;
            if (tries === 6) throw new Aborted();
            this.toTV({ t: "toast", text: `\u81F3\u5C11\u8981 ${info.minPlayers} \u4E2A\u4EBA Needs ${info.minPlayers} players` });
          }
          await this.step({ screen: "intro", game: info }, 15);
          const g = new Game(this, run, def);
          await TYPES[def.type](g);
          const rows = rankGame(g.results());
          recordGroup(this.s, def.id, rows, this.s.double ? 2 : 1);
          this.s.played.push(def.id);
          const double = !!this.s.double;
          this.s.double = false;
          this.save();
          await this.step({ screen: "result", game: info, rows, double, unit: g.unit }, 14);
          return () => this.show({ screen: "board" });
        });
      }
      // ---------- one-on-one ----------
      duelGame(id) {
        return this.duelCatalog().some((g) => g.id === id) ? id : null;
      }
      challenge(from, m) {
        const d = challenge(this.s, from, m.to, { game: this.duelGame(m.game), bestOf: m.bestOf });
        if (!d) return this.toPlayer(from, { t: "toast", text: "\u4F60\u5DF2\u7ECF\u6709\u4E00\u573A\u6311\u6218\u5728\u7B49 You already have a challenge waiting" });
        this.save();
        this.sync();
      }
      /** The one asked says yes or no, or the one who asked takes it back. */
      answerChallenge(pid, m) {
        const d = openDuels(this.s).find((x) => x.id === m.id);
        if (!d) return this.sync();
        if (d.from === pid && !m.yes) dropDuel(this.s, d.id);
        else if (answerDuel(this.s, d.id, pid, !!m.yes) && !m.yes) this.toPlayer(d.from, { t: "toast", text: `${this.s.players[pid].name} \u8BF4\u4E0B\u6B21\u5427 said not now` });
        this.save();
        this.sync();
      }
      /** Two players, everyone else watches. Level rounds are played again, at most twice in one match. */
      startDuel(id) {
        if (this.run) return;
        const d = openDuels(this.s).find((x) => x.id === id && x.status === "ready");
        const pool = this.duelCatalog();
        if (!d || !pool.length) return;
        const recent = new Set(this.s.played.slice(-10));
        const pick = this.duelGame(d.game) ?? shuffle([...pool]).sort((x, y) => recent.has(x.id) - recent.has(y.id))[0].id;
        const def = this.customised(PLAYABLE.find((g) => g.id === pick));
        const { from: a, to: b } = d;
        return this.guard(async (run) => {
          const info = card(def);
          const need = Math.ceil(d.bestOf / 2);
          const duel = run.duel = { a, b, bestOf: d.bestOf, score: [0, 0], round: 1, before: headToHead(this.s, a, b) };
          run.def = def;
          run.players = /* @__PURE__ */ new Set([a, b]);
          await this.step({ screen: "versus", game: info }, 10);
          await this.step({ screen: "intro", game: info }, 15);
          let g;
          for (let level = 0; ; ) {
            g = new Game(this, run, def);
            await TYPES[def.type](g);
            const rows = rankGame(g.results());
            const won = rows[0].rank === rows[1].rank ? null : rows[0].pid;
            if (won) duel.score[won === a ? 0 : 1]++;
            else level++;
            if (Math.max(...duel.score) >= need || level > 2) break;
            await this.step({ screen: "duelround", game: info, rows, won }, 6);
            duel.round++;
          }
          const [x, y] = duel.score;
          duel.winner = x === y ? null : x > y ? a : b;
          recordDuel(this.s, def.id, a, b, duel.score, duel.winner);
          dropDuel(this.s, d.id);
          this.s.played.push(def.id);
          duel.after = headToHead(this.s, a, b);
          this.save();
          await this.step({ screen: "duelresult", game: info, unit: g.unit }, 14);
          return () => this.show({ screen: "duelboard" });
        });
      }
      /** Shows one step until time runs out, `finish()` is called, or the host skips. */
      step(fields, seconds, onAct, done) {
        if (this.run?.stopped) return Promise.reject(new Aborted());
        return new Promise((resolve, reject) => {
          let timer;
          const live = { ...fields, step: ++this.stepNo, startedAt: Date.now(), deadline: Date.now() + seconds * 1e3, seconds };
          const end = (fn) => (v) => {
            clearTimeout(timer);
            live.finish = live.skip = live.abort = () => {
            };
            live.onAct = void 0;
            fn(v);
          };
          live.finish = live.skip = end(resolve);
          live.hold = () => clearTimeout(timer);
          live.abort = end(() => reject(new Aborted()));
          live.arm = () => {
            clearTimeout(timer);
            timer = setTimeout(live.finish, Math.max(0, live.deadline - Date.now()));
          };
          live.onAct = onAct && ((pid, v, step) => {
            if (!live.pausedAt && (step === void 0 || step === live.step)) onAct(pid, v);
          });
          live.check = () => {
            if (done?.()) live.finish();
          };
          this.live = live;
          live.arm();
          this.sync();
        });
      }
      togglePause() {
        const l = this.live;
        if (!l?.arm || l.noPause) return;
        if (l.pausedAt) {
          const gap = Date.now() - l.pausedAt;
          l.deadline += gap;
          l.startedAt += gap;
          l.pausedAt = null;
          l.arm();
        } else {
          l.pausedAt = Date.now();
          l.hold();
        }
        this.sync();
      }
      awards() {
        return awards(this.s);
      }
      // ---------- views ----------
      syncSoon() {
        if (this.pending) return;
        this.pending = setTimeout(() => {
          this.pending = null;
          this.sync();
        }, 120);
      }
      sync() {
        const duels = new Map(duelBoard(this.s).map(({ pid, ...d }) => [pid, d]));
        const players = standings(this.s).map(({ pid, ...m }) => ({ ...m, p: this.s.players[pid] })).map(({ p, ...m }) => ({
          id: p.id,
          name: p.name,
          char: p.char,
          ...m,
          score: m.first,
          duel: duels.get(p.id),
          noPhone: p.noPhone,
          seen: p.seen,
          online: p.noPhone || this.online(p.id)
        }));
        const l = this.live;
        const now = Date.now();
        const base = {
          t: "state",
          now,
          players,
          hostId: this.s.hostId,
          family: this.s.family,
          double: !!this.s.double,
          running: !!this.run,
          screen: l?.screen ?? "lobby",
          off: Object.keys(this.s.custom).filter((id) => this.s.custom[id].off),
          step: l?.step ?? 0,
          left: l?.deadline ? l.deadline - (l.pausedAt ?? now) : null,
          seconds: l?.seconds,
          paused: !!l?.pausedAt,
          game: l?.game ?? (this.run?.def && card(this.run.def)),
          playing: this.run ? [...this.run.players] : [],
          choices: l?.choices,
          votes: l?.votes,
          rows: l?.rows,
          awards: l?.awards,
          cheers: this.s.emotes !== false,
          emotes: this.s.emotes !== false,
          wishes: this.s.wishes ?? {},
          loves: this.s.loves ?? {},
          played: this.s.played,
          last: this.s.played.at(-1) ?? null,
          suggest: this.suggest(),
          queue: this.s.queue ?? [],
          unit: l?.unit,
          wasDouble: l?.double,
          won: l?.won,
          duel: this.run?.duel,
          rivals: rivalries(this.s),
          duelGames: this.duelCatalog().map((g) => g.id),
          challenges: openDuels(this.s, now).map((d) => ({ ...d, left: d.status === "asked" ? d.at + ASK_MS - now : null }))
        };
        for (const [ws, c] of this.sockets) {
          const seen = l?.tv?.art && c.art === l.step;
          if (c.role === "tv") c.art = l?.step;
          if (c.role === "tv") this.send(ws, { ...base, tv: seen ? { ...l.tv, art: void 0 } : l?.tv, hidden: !!l?.hidden, judge: l?.judge, custom: this.s.custom });
          else if (c.role === "phone") {
            const host = !!c.pid && c.pid === this.s.hostId;
            const inGame = this.run?.players.has(c.pid);
            this.send(ws, {
              ...base,
              me: c.pid ?? null,
              host,
              inGame: !!inGame,
              history: c.pid ? history(this.s, c.pid) : [],
              targets: c.pid ? topTargets(this.s, c.pid) : [],
              ui: c.pid && l?.phone ? l.phone(c.pid, !!inGame) : void 0,
              judge: host ? l?.judge : void 0,
              tvAsking: host && [...this.sockets.values()].some((x) => x.asking),
              custom: host ? this.s.custom : void 0
            });
          }
        }
      }
    };
    Game = class {
      constructor(room2, run, def) {
        this.room = room2;
        this.run = run;
        this.def = def;
        this.raw = /* @__PURE__ */ new Map();
        this.ms = /* @__PURE__ */ new Map();
        this.unit = "points";
      }
      opt(name, fallback) {
        return this.def.options?.[name] ?? fallback;
      }
      /** Everyone playing. `phones` leaves out guests the host added without a phone. */
      get players() {
        return [...this.run.players].filter((pid) => this.room.s.players[pid]);
      }
      get phones() {
        return this.players.filter((pid) => !this.room.s.players[pid].noPhone);
      }
      present() {
        return this.phones.filter((pid) => this.room.online(pid));
      }
      name(pid) {
        return this.room.s.players[pid]?.name ?? "Someone";
      }
      add(pid, n) {
        if (this.run.players.has(pid)) this.raw.set(pid, (this.raw.get(pid) ?? 0) + n);
      }
      /** People watching a one-on-one, who can vote on it. */
      get crowd() {
        return Object.values(this.room.s.players).filter((p) => !p.noPhone && !this.run.players.has(p.id) && this.room.online(p.id)).map((p) => p.id);
      }
      /** One row per player for ranking. `ms` breaks ties and counts only in games that ask with `clock`. */
      results() {
        return this.players.map((pid) => ({ pid, raw: this.raw.get(pid) ?? 0, ms: this.ms.get(pid) ?? 0 }));
      }
      /** Picks content this party has not seen yet, starting over only when it runs out. */
      content(n) {
        const all = this.def.content ?? [];
        const used = this.room.s.used[this.def.id] ??= [];
        let fresh = all.map((_, i) => i).filter((i) => !used.includes(i));
        if (fresh.length < n) {
          used.length = 0;
          fresh = all.map((_, i) => i);
        }
        const picks = shuffle(shuffle(fresh).sort((a, b) => !!all[b].mine - !!all[a].mine).slice(0, n));
        used.push(...picks);
        return picks.map((i) => all[i]);
      }
      /** Shows a step and waits. */
      show(tv, seconds, phone) {
        return this.room.step({ screen: "play", tv, phone: (pid, inGame) => inGame && phone ? phone(pid) : { ui: "look" } }, seconds);
      }
      /**
       * Shows a step and collects one answer from each player in `who`.
       * `check(v, pid)` returns the accepted value, or undefined to refuse it.
       * `rest(pid)` is what players who are not asked see. `crowd` lets people outside the game answer. `clock` makes quicker answers win ties.
       * Returns Map pid -> { v, ms }.
       */
      async ask({ tv, phone, rest, seconds, who, check = (v) => v, change = false, crowd = false, clock = false }) {
        const asked = new Set(who ?? this.phones);
        const got = /* @__PURE__ */ new Map();
        const started = Date.now();
        const waiting = () => [...asked].filter((pid) => !got.has(pid) && (crowd || this.run.players.has(pid)) && this.room.online(pid));
        const allIn = () => got.size > 0 && waiting().length === 0;
        let live;
        const wait2 = this.room.step({
          screen: "play",
          tv: { ...tv, answered: [], total: asked.size },
          phone: (pid, inGame) => !(crowd || inGame) ? { ui: "look" } : !asked.has(pid) ? inGame && rest ? rest(pid) : { ui: "look" } : got.has(pid) && !change ? { ui: "sent" } : { ...phone(pid), sent: got.get(pid)?.v }
        }, seconds, (pid, v) => {
          if (!asked.has(pid) || got.has(pid) && !change) return;
          const ok = check(v, pid);
          if (ok === void 0) return this.room.toPlayer(pid, { t: "nope" });
          got.set(pid, { v: ok, ms: Date.now() - started });
          live.tv.answered = [...got.keys()];
          this.room.syncSoon();
          if (!change && allIn()) setTimeout(live.finish, 500);
        }, () => !change && allIn());
        live = this.room.live;
        await wait2;
        if (clock) for (const pid of asked) this.ms.set(pid, (this.ms.get(pid) ?? 0) + (got.get(pid)?.ms ?? seconds * 1e3));
        return got;
      }
      /** A free-running step for races and drawing: `onAct` sees every message. */
      async stream({ tv, phone, seconds, onAct, tick, every = 200, noPause = true }) {
        const wait2 = this.room.step({ screen: "play", tv, phone, noPause }, seconds, (pid, v) => {
          if (this.run.players.has(pid)) onAct(pid, v, live);
        });
        const live = this.room.live;
        const beat = tick && setInterval(() => tick(live), every);
        try {
          await wait2;
        } finally {
          clearInterval(beat);
        }
      }
      tv(msg) {
        this.room.toTV(msg);
      }
      tell(pid, msg) {
        this.room.toPlayer(pid, msg);
      }
      sync() {
        this.room.syncSoon();
      }
    };
  }
});

// src/worker.js
var worker_exports = {};
__export(worker_exports, {
  Room: () => Room,
  default: () => worker_default
});
var page, worker_default;
var init_worker = __esm({
  "src/worker.js"() {
    init_room();
    page = (env2, url, file) => env2.ASSETS.fetch(new Request(new URL(file, url)));
    worker_default = {
      async fetch(request, env2) {
        const url = new URL(request.url);
        const ws = url.pathname.match(/^\/ws\/([A-Z]{4})$/);
        if (ws) {
          if (request.headers.get("Upgrade") !== "websocket") return new Response("Expected a WebSocket", { status: 426 });
          return env2.ROOM.get(env2.ROOM.idFromName(ws[1])).fetch(request);
        }
        if (url.pathname === "/" || url.pathname === "/tv") return page(env2, url, "/tv.html");
        if (/^\/[A-Za-z]{4}$/.test(url.pathname)) return page(env2, url, "/phone.html");
        return new Response("Not found", { status: 404 });
      }
    };
  }
});

// laptop/server.js
import http from "node:http";
import dgram from "node:dgram";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

// node_modules/ws/wrapper.mjs
var import_stream = __toESM(require_stream(), 1);
var import_extension = __toESM(require_extension(), 1);
var import_permessage_deflate = __toESM(require_permessage_deflate(), 1);
var import_receiver = __toESM(require_receiver(), 1);
var import_sender = __toESM(require_sender(), 1);
var import_subprotocol = __toESM(require_subprotocol(), 1);
var import_websocket = __toESM(require_websocket(), 1);
var import_websocket_server = __toESM(require_websocket_server(), 1);

// laptop/server.js
var Side = class {
  note = null;
  attach(ws) {
    this.ws = ws;
    ws.on("message", (data) => {
      const text2 = String(data);
      if (this.room?.auto && text2 === this.room.auto.request) return ws.send(this.room.auto.response);
      this.room?.it.webSocketMessage(this, text2);
    });
    ws.on("close", (code, reason) => {
      this.room?.sides.delete(this);
      this.room?.it.webSocketClose?.(this, code, String(reason), true);
    });
  }
  send(data) {
    this.ws.send(data);
  }
  close(code, reason) {
    this.ws.close(code, reason);
  }
  serializeAttachment(v) {
    this.note = structuredClone(v);
  }
  deserializeAttachment() {
    return structuredClone(this.note);
  }
};
globalThis.WebSocketPair = class {
  constructor() {
    this[0] = this[1] = new Side();
  }
};
globalThis.WebSocketRequestResponsePair = class {
  constructor(request, response) {
    this.request = request;
    this.response = response;
  }
};
var PlainResponse = globalThis.Response;
globalThis.Response = class extends PlainResponse {
  constructor(body, init) {
    if (init?.status === 101) return { status: 101, webSocket: init.webSocket };
    super(body, init);
  }
};
var { default: worker, Room: Room2 } = await Promise.resolve().then(() => (init_worker(), worker_exports));
var home = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
var PUBLIC = path.join(home, "public");
var SAVED = process.env.PARTY_DATA ?? path.join(home, "party-data");
fs.mkdirSync(SAVED, { recursive: true });
function storage(name) {
  const file = path.join(SAVED, `${name}.json`);
  let all = {}, timer;
  try {
    all = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (e) {
    if (e.code !== "ENOENT") fs.renameSync(file, `${file}.damaged`);
  }
  const write = () => {
    clearTimeout(timer);
    timer = null;
    fs.writeFileSync(`${file}.new`, JSON.stringify(all));
    fs.renameSync(`${file}.new`, file);
  };
  const later = () => {
    timer ??= setTimeout(() => {
      try {
        write();
      } catch (e) {
        console.error("Could not save, trying again:", e.message);
        timer = null;
        later();
      }
    }, 200);
  };
  flushers.push(() => timer && write());
  return {
    get: async (key) => structuredClone(all[key]),
    put: async (key, value) => {
      all[key] = value;
      later();
    },
    delete: async (key) => {
      delete all[key];
      later();
    }
  };
}
var flushers = [];
var quit = () => {
  for (const f of flushers) try {
    f();
  } catch {
  }
  process.exit();
};
for (const s of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(s, quit);
var rooms = /* @__PURE__ */ new Map();
async function room(name) {
  if (!rooms.has(name)) {
    const box2 = { sides: /* @__PURE__ */ new Set(), auto: null, ready: null, it: null };
    rooms.set(name, box2);
    box2.it = new Room2({
      storage: storage(name),
      blockConcurrencyWhile: (fn) => box2.ready = fn(),
      acceptWebSocket: (side) => {
        side.room = box2;
        box2.sides.add(side);
      },
      getWebSockets: () => [...box2.sides],
      setWebSocketAutoResponse: (pair2) => {
        box2.auto = pair2;
      }
    }, env);
  }
  const box = rooms.get(name);
  await box.ready;
  return box.it;
}
var TYPES2 = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".mp3": "audio/mpeg", ".mp4": "video/mp4", ".webp": "image/webp" };
async function asset(pathname) {
  const file = path.normalize(path.join(PUBLIC, pathname));
  if (!file.startsWith(PUBLIC + path.sep) || !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) return null;
  let body = fs.readFileSync(file);
  if (pathname === "/tv.html") body = String(body).replace("<head>", `<head>
<script>window.PARTY_ADDRESS = ${JSON.stringify(`http://${await address()}:${port}`)}</script>`);
  return new PlainResponse(body, { headers: { "content-type": TYPES2[path.extname(file)] ?? "application/octet-stream", "cache-control": "no-cache" } });
}
var env = {
  ASSETS: { fetch: async (req) => await asset(new URL(req.url).pathname) ?? new PlainResponse("Not found", { status: 404 }) },
  ROOM: { idFromName: (n) => n, get: (n) => ({ fetch: async (req) => (await room(n)).fetch(req) }) }
};
async function address() {
  const routed = await new Promise((done) => {
    const s = dgram.createSocket("udp4");
    s.on("error", () => {
      s.close();
      done(null);
    });
    s.connect(53, "1.1.1.1", () => {
      const a = s.address().address;
      s.close();
      done(a);
    });
  });
  if (routed && routed !== "0.0.0.0") return routed;
  const all = Object.entries(os.networkInterfaces()).filter(([n]) => !/virtual|vmware|vethernet|wsl|docker|tailscale|utun/i.test(n)).flatMap(([, a]) => a);
  return all.find((a) => a.family === "IPv4" && !a.internal && !a.address.startsWith("169.254."))?.address ?? "localhost";
}
var asRequest = (req) => new Request(`http://${req.headers.host ?? "localhost"}${req.url}`, { headers: Object.entries(req.headers).filter(([k]) => !k.startsWith(":")) });
var server = http.createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, "http://localhost");
    if (pathname === "/party-check") return res.end("christmas-party");
    const out = await asset(decodeURIComponent(pathname)) ?? await worker.fetch(asRequest(req), env);
    res.writeHead(out.status, Object.fromEntries(out.headers));
    res.end(Buffer.from(await out.arrayBuffer()));
  } catch (e) {
    console.error(e.message);
    if (!res.headersSent) res.writeHead(500);
    res.end("Something went wrong");
  }
});
var wss = new import_websocket_server.default({ noServer: true, maxPayload: 1 << 20 });
server.on("upgrade", async (req, socket, head) => {
  socket.on("error", () => {
  });
  try {
    const out = await worker.fetch(asRequest(req), env);
    if (out.status !== 101) return socket.end("HTTP/1.1 404 Not Found\r\n\r\n");
    wss.handleUpgrade(req, socket, head, (ws) => {
      ws.on("error", () => {
      });
      ws.alive = true;
      ws.on("pong", () => {
        ws.alive = true;
      });
      out.webSocket.attach(ws);
    });
  } catch (e) {
    console.error(e.message);
    socket.destroy();
  }
});
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.alive) ws.terminate();
    else {
      ws.alive = false;
      ws.ping();
    }
  }
}, 2e4);
function open(url) {
  if (process.env.PARTY_NO_BROWSER) return;
  const [cmd, args] = process.platform === "win32" ? ["cmd", ["/c", "start", "", url]] : process.platform === "darwin" ? ["open", [url]] : ["xdg-open", [url]];
  spawn(cmd, args, { stdio: "ignore", detached: true }).on("error", () => {
  }).unref();
}
var port = Number(process.env.PORT ?? 8787);
var last = port + 10;
server.on("error", async (e) => {
  if (e.code !== "EADDRINUSE" || port >= last) {
    console.error(`Could not start: ${e.message}`);
    process.exit(1);
  }
  const already = await fetch(`http://localhost:${port}/party-check`, { signal: AbortSignal.timeout(2e3) }).then((r) => r.text()).catch(() => "");
  if (already === "christmas-party") {
    console.log("The party is already running. Opening it again.");
    open(`http://localhost:${port}`);
    return setTimeout(() => process.exit(), 1e3);
  }
  server.listen(++port);
});
server.on("listening", async () => {
  const at = await address();
  console.log(`
  \u{1F384} The party is on! \u6D3E\u5BF9\u5F00\u59CB\u5566\uFF01

  On this laptop \u8FD9\u53F0\u7535\u8111:   http://localhost:${port}
  On phones \u624B\u673A:            http://${at}:${port}

  Phones must be on the same Wi-Fi as this laptop. \u624B\u673A\u8981\u8FDE\u540C\u4E00\u4E2A Wi-Fi\u3002
  Keep this window open. Close it to stop. \u4E0D\u8981\u5173\u8FD9\u4E2A\u7A97\u53E3\u3002
`);
  if (at === "localhost") console.log("  No Wi-Fi found. Connect this laptop to Wi-Fi, then refresh the page.\n");
  open(`http://localhost:${port}`);
});
server.listen(port);
