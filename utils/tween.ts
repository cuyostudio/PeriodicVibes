// tween.js - https://github.com/sole/tween.js
// Adapted for ES Module export

const TWEEN = (function() {
    var a: any[] = [];
    return {
        REVISION: "7",
        getAll: function() {
            return a
        },
        removeAll: function() {
            a = []
        },
        add: function(c: any) {
            a.push(c)
        },
        remove: function(c: any) {
            var idx = a.indexOf(c);
            if(idx !== -1) a.splice(idx, 1)
        },
        update: function(c?: number) {
            if (0 === a.length)
                return !1;
            for (var b = 0, d = a.length, time = void 0 !== c ? c : Date.now(); b < d;)
                a[b].update(time) ? b++ : (a.splice(b, 1), d--);
            return !0
        },
        Tween: function(this: any, obj: any) {
            var c: any = {}, b: any = {}, d = 1E3, e = 0, f: any = null, h = (TWEEN as any).Easing.Linear.None, r = (TWEEN as any).Interpolation.Linear, k: any[] = [], l: any = null, m = !1, n: any = null, p: any = null;
            this.to = function(a: any, c: any) {
                null !== c && (d = c);
                b = a;
                return this
            };
            this.start = function(time?: number) {
                (TWEEN as any).add(this);
                m = !1;
                f = void 0 !== time ? time : Date.now();
                f += e;
                for (var g in b)
                    if (null !== obj[g]) {
                        if (b[g] instanceof Array) {
                            if (0 === b[g].length)
                                continue;
                                b[g] = [obj[g]].concat(b[g])
                            }
                            c[g] = obj[g]
                    }
                return this
            };
            this.stop = function() {
                (TWEEN as any).remove(this);
                return this
            };
            this.delay = function(a: any) {
                e = a;
                return this
            };
            this.easing = function(a: any) {
                h = a;
                return this
            };
            this.interpolation = function(a: any) {
                r = a;
                return this
            };
            this.chain = function() {
                k = arguments as any;
                return this
            };
            this.onStart = function(a: any) {
                l = a;
                return this
            };
            this.onUpdate = function(a: any) {
                n = a;
                return this
            };
            this.onComplete = function(a: any) {
                p = a;
                return this
            };
            this.update = function(time: number) {
                if (time < f)
                    return !0;
                !1 === m && (null !== l && l.call(obj), m = !0);
                var g = (time - f) / d, g = 1 < g ? 1 : g, i = h(g), j;
                for (j in c) {
                    var s = c[j], q = b[j];
                    obj[j] = q instanceof Array ? r(q, i) : s + (q - s) * i
                }
                null !== n && n.call(obj, i);
                if (1 == g) {
                    null !== p && p.call(obj);
                    g = 0;
                    for (i = k.length; g < i; g++)
                        k[g].start(time);
                    return !1
                }
                return !0
            }
        },
        Easing: {
            Linear: {
                None: function(a: number) {
                    return a
                }
            },
            Quadratic: {
                In: function(a: number) {
                    return a * a
                },
                Out: function(a: number) {
                    return a * (2 - a)
                },
                InOut: function(a: number) {
                    return 1 > (a *= 2) ? 0.5 * a * a : - 0.5 * (--a * (a - 2) - 1)
                }
            },
            Cubic: {
                In: function(a: number) {
                    return a * a * a
                },
                Out: function(a: number) {
                    return --a * a * a + 1
                },
                InOut: function(a: number) {
                    return 1 > (a *= 2) ? 0.5 * a * a * a : 0.5 * ((a -= 2) * a * a + 2)
                }
            },
            Quartic: {
                In: function(a: number) {
                    return a * a * a * a
                },
                Out: function(a: number) {
                    return 1 - --a * a * a * a
                },
                InOut: function(a: number) {
                    return 1 > (a *= 2) ? 0.5 * a * a * a * a : - 0.5 * ((a -= 2) * a * a * a - 2)
                }
            },
            Quintic: {
                In: function(a: number) {
                    return a * a * a * a * a
                },
                Out: function(a: number) {
                    return --a * a * a * a * a + 1
                },
                InOut: function(a: number) {
                    return 1 > (a *= 2) ? 0.5 * a * a * a * a * a : 0.5 * ((a -= 2) * a * a * a * a + 2)
                }
            },
            Sinusoidal: {
                In: function(a: number) {
                    return 1 - Math.cos(a * Math.PI / 2)
                },
                Out: function(a: number) {
                    return Math.sin(a * Math.PI / 2)
                },
                InOut: function(a: number) {
                    return 0.5 * (1 - Math.cos(Math.PI * a))
                }
            },
            Exponential: {
                In: function(a: number) {
                    return 0 === a ? 0 : Math.pow(1024, a - 1)
                },
                Out: function(a: number) {
                    return 1 === a ? 1 : 1 - Math.pow(2, - 10 * a)
                },
                InOut: function(a: number) {
                    return 0 === a ? 0 : 1 === a ? 1 : 1 > (a *= 2) ? 0.5 * Math.pow(1024, a - 1) : 0.5 * ( - Math.pow(2, - 10 * (a - 1)) + 2)
                }
            },
            Circular: {
                In: function(a: number) {
                    return 1 - Math.sqrt(1 - a * a)
                },
                Out: function(a: number) {
                    return Math.sqrt(1 - --a * a)
                },
                InOut: function(a: number) {
                    return 1 > (a *= 2) ? -0.5 * (Math.sqrt(1 - a * a) - 1) : 0.5 * (Math.sqrt(1 - (a -= 2) * a) + 1)
                }
            },
            Elastic: {
                In: function(a: number) {
                    var c, b = 0.1;
                    if (0 === a) return 0;
                    if (1 === a) return 1;
                    !b || 1 > b ? (b = 1, c = 0.1) : c = 0.4 * Math.asin(1 / b) / (2 * Math.PI);
                    return - (b * Math.pow(2, 10 * (a -= 1)) * Math.sin((a - c) * 2 * Math.PI / 0.4))
                },
                Out: function(a: number) {
                    var c, b = 0.1;
                    if (0 === a) return 0;
                    if (1 === a) return 1;
                    !b || 1 > b ? (b = 1, c = 0.1) : c = 0.4 * Math.asin(1 / b) / (2 * Math.PI);
                    return b * Math.pow(2, - 10 * a) * Math.sin((a - c) * 2 * Math.PI / 0.4) + 1
                },
                InOut: function(a: number) {
                    var c, b = 0.1;
                    if (0 === a) return 0;
                    if (1 === a) return 1;
                    !b || 1 > b ? (b = 1, c = 0.1) : c = 0.4 * Math.asin(1 / b) / (2 * Math.PI);
                    return 1 > (a *= 2) ? -0.5 * b * Math.pow(2, 10 * (a -= 1)) * Math.sin((a - c) * 2 * Math.PI / 0.4) : 0.5 * b * Math.pow(2, - 10 * (a -= 1)) * Math.sin((a - c) * 2 * Math.PI / 0.4) + 1
                }
            },
            Back: {
                In: function(a: number) {
                    return a * a * (2.70158 * a - 1.70158)
                },
                Out: function(a: number) {
                    return --a * a * (2.70158 * a + 1.70158) + 1
                },
                InOut: function(a: number) {
                    return 1 > (a *= 2) ? 0.5 * a * a * (3.5949095 * a - 2.5949095) : 0.5 * ((a -= 2) * a * (3.5949095 * a + 2.5949095) + 2)
                }
            },
            Bounce: {
                In: function(a: number) {
                    return 1 - (TWEEN as any).Easing.Bounce.Out(1 - a)
                },
                Out: function(a: number) {
                    return a < 1 / 2.75 ? 7.5625 * a * a : a < 2 / 2.75 ? 7.5625 * (a -= 1.5 / 2.75) * a + 0.75 : a < 2.5 / 2.75 ? 7.5625 * (a -= 2.25 / 2.75) * a + 0.9375 : 7.5625 * (a -= 2.625 / 2.75) * a + 0.984375
                },
                InOut: function(a: number) {
                    return 0.5 > a ? 0.5 * (TWEEN as any).Easing.Bounce.In(2 * a) : 0.5 * (TWEEN as any).Easing.Bounce.Out(2 * a - 1) + 0.5
                }
            }
        },
        Interpolation: {
            Linear: function(a: any, c: any) {
                var b = a.length - 1, d = b * c, e = Math.floor(d), f = (TWEEN as any).Interpolation.Utils.Linear;
                return 0 > c ? f(a[0], a[1], d) : 1 < c ? f(a[b], a[b - 1], b - d) : f(a[e], a[e + 1 > b ? b: e + 1], d - e)
            },
            Bezier: function(a: any, c: any) {
                var b = 0, d = a.length - 1, e = Math.pow, f = (TWEEN as any).Interpolation.Utils.Bernstein, h;
                for (h = 0; h <= d; h++)
                    b += e(1 - c, d - h) * e(c, h) * a[h] * f(d, h);
                return b
            },
            CatmullRom: function(a: any, c: number) {
                var b = a.length - 1, d = b * c, e = Math.floor(d), f = (TWEEN as any).Interpolation.Utils.CatmullRom;
                return a[0] === a[b] ? (0 > c && (e = Math.floor(d = b * (1 + c))), f(a[(e - 1 + b)%b], a[e], a[(e + 1)%b], a[(e + 2)%b], d - e)) : 0 > c ? a[0] - (f(a[0], a[0], a[1], a[1], - d) - a[0]) : 1 < c ? a[b] - (f(a[b], a[b], a[b - 1], a[b - 1], d - b) - a[b]) : f(a[e ? e - 1: 0], a[e], a[b < e + 1 ? b: e + 1], a[b < e + 2 ? b: e + 2], d - e)
            },
            Utils: {
                Linear: function(a: number, c: number, b: number) {
                    return (c - a) * b + a
                },
                Bernstein: function(a: number, c: number) {
                    var b = (TWEEN as any).Interpolation.Utils.Factorial;
                    return b(a) / b(c) / b(a - c)
                },
                Factorial: function() {
                    var a = [1];
                    return function(c: number) {
                        var b = 1, d;
                        if (a[c]) return a[c];
                        for (d = c; 1 < d; d--) b *= d;
                        return a[c] = b
                    }
                }(),
                CatmullRom: function(a: number, c: number, b: number, d: number, e: number) {
                    var a1 = 0.5 * (b - a), d1 = 0.5 * (d - c), f = e * e;
                    return (2 * c - 2 * b + a1 + d1) * e * f + ( - 3 * c + 3 * b - 2 * a1 - d1) * f + a1 * e + c
                }
            }
        }
    }
})();

export { TWEEN };