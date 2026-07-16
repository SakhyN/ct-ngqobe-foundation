/* =========================================================
   EVENTS DATA LAYER — dual mode (Firebase live / localStorage demo)
   API:
     EventsData.init()                  → Promise (loads Firebase if live)
     EventsData.subscribe(cb)           → cb(eventsArray) fires now + on every change (real-time)
     EventsData.save(event)             → Promise (add or update; event.id optional)
     EventsData.remove(id)              → Promise
   Event shape:
     { id, title, date "YYYY-MM-DD", time "HH:MM", venue, town,
       description, category, rsvp (bool), createdAt }
   ========================================================= */
(function (global) {
    'use strict';

    const LS_KEY = 'ctn_events_v1';
    const cfg = global.SITE_CONFIG || { DEMO_MODE: true };
    let db = null;
    const subscribers = [];

    /* ---------- helpers ---------- */
    function uid() {
        return 'ev_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    }

    function sortByDate(list) {
        return list.slice().sort(function (a, b) {
            return (a.date + (a.time || '')) < (b.date + (b.time || '')) ? -1 : 1;
        });
    }

    function seedEvents() {
        const today = new Date();
        function plusDays(n) {
            const d = new Date(today.getTime() + n * 86400000);
            return d.toISOString().slice(0, 10);
        }
        return [
            {
                id: uid(),
                title: 'C.T. Ngqobe Memorial Choral Tribute',
                date: plusDays(21),
                time: '14:00',
                venue: 'Community Hall',
                town: 'East London',
                description: 'An afternoon of tribute performances celebrating the compositions and teaching legacy of C.T. Ngqobe, featuring local school and church choirs.',
                category: 'Tribute Concert',
                rsvp: true,
                createdAt: Date.now()
            },
            {
                id: uid(),
                title: 'Youth Choral Workshop & Career Guidance Day',
                date: plusDays(45),
                time: '09:00',
                venue: 'To be announced',
                town: 'Buffalo City',
                description: 'A development day for young singers: vocal training, sight-reading basics, and career guidance sessions in the spirit of the Foundation\u2019s mission.',
                category: 'Workshop',
                rsvp: true,
                createdAt: Date.now()
            }
        ];
    }

    /* ---------- demo mode (localStorage) ---------- */
    function lsRead() {
        try {
            const raw = localStorage.getItem(LS_KEY);
            if (!raw) {
                const seeded = seedEvents();
                localStorage.setItem(LS_KEY, JSON.stringify(seeded));
                return seeded;
            }
            return JSON.parse(raw) || [];
        } catch (e) {
            return [];
        }
    }

    function lsWrite(list) {
        localStorage.setItem(LS_KEY, JSON.stringify(list));
        notify(list);
    }

    function notify(list) {
        const sorted = sortByDate(list);
        subscribers.forEach(function (cb) {
            try { cb(sorted); } catch (e) { /* keep other subscribers alive */ }
        });
    }

    /* ---------- live mode (Firebase compat SDK) ---------- */
    function loadScript(src) {
        return new Promise(function (resolve, reject) {
            const s = document.createElement('script');
            s.src = src;
            s.onload = resolve;
            s.onerror = reject;
            document.head.appendChild(s);
        });
    }

    function initFirebase() {
        return loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js')
            .then(function () {
                return loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js');
            })
            .then(function () {
                if (!firebase.apps.length) firebase.initializeApp(cfg.firebase);
                db = firebase.firestore();
                // Real-time listener — every visitor sees changes instantly
                db.collection(cfg.EVENTS_COLLECTION || 'events')
                    .onSnapshot(function (snap) {
                        const list = [];
                        snap.forEach(function (doc) {
                            const d = doc.data();
                            d.id = doc.id;
                            list.push(d);
                        });
                        notify(list);
                    }, function (err) {
                        console.error('Firestore listener error:', err);
                    });
            });
    }

    /* ---------- public API ---------- */
    const EventsData = {
        mode: cfg.DEMO_MODE ? 'demo' : 'live',

        init: function () {
            if (cfg.DEMO_MODE) {
                // cross-tab "real-time" in demo mode
                window.addEventListener('storage', function (e) {
                    if (e.key === LS_KEY) notify(lsRead());
                });
                return Promise.resolve();
            }
            return initFirebase();
        },

        subscribe: function (cb) {
            subscribers.push(cb);
            if (cfg.DEMO_MODE) cb(sortByDate(lsRead()));
            // live mode: onSnapshot fires immediately with current data
        },

        save: function (event) {
            if (!event.title || !event.date) {
                return Promise.reject(new Error('Title and date are required.'));
            }
            if (cfg.DEMO_MODE) {
                const list = lsRead();
                if (event.id) {
                    const i = list.findIndex(function (e) { return e.id === event.id; });
                    if (i > -1) list[i] = event; else list.push(event);
                } else {
                    event.id = uid();
                    event.createdAt = Date.now();
                    list.push(event);
                }
                lsWrite(list);
                return Promise.resolve(event.id);
            }
            const col = db.collection(cfg.EVENTS_COLLECTION || 'events');
            if (event.id) {
                const id = event.id;
                const copy = Object.assign({}, event);
                delete copy.id;
                return col.doc(id).set(copy).then(function () { return id; });
            }
            event.createdAt = Date.now();
            return col.add(event).then(function (ref) { return ref.id; });
        },

        remove: function (id) {
            if (cfg.DEMO_MODE) {
                lsWrite(lsRead().filter(function (e) { return e.id !== id; }));
                return Promise.resolve();
            }
            return db.collection(cfg.EVENTS_COLLECTION || 'events').doc(id).delete();
        }
    };

    global.EventsData = EventsData;
})(window);
