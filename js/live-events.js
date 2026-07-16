/* =========================================================
   LIVE EVENTS RENDERER — renders into #live-events-grid
   Real-time: re-renders automatically whenever events change.
   ========================================================= */
(function () {
    'use strict';

    const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function fmtTime(t) {
        return t ? t : '';
    }

    function makeICS(ev) {
        const dt = (ev.date || '').replace(/-/g, '');
        const tm = (ev.time || '10:00').replace(':', '') + '00';
        const ics = [
            'BEGIN:VCALENDAR', 'VERSION:2.0',
            'PRODID:-//CT Ngqobe Choral Foundation//Events//EN',
            'BEGIN:VEVENT',
            'UID:' + ev.id + '@ctngqobe',
            'DTSTART:' + dt + 'T' + tm,
            'SUMMARY:' + (ev.title || '').replace(/[\n,;]/g, ' '),
            'LOCATION:' + ((ev.venue || '') + ' ' + (ev.town || '')).trim().replace(/[\n,;]/g, ' '),
            'DESCRIPTION:' + (ev.description || '').replace(/\n/g, ' '),
            'END:VEVENT', 'END:VCALENDAR'
        ].join('\r\n');
        return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
    }

    function rsvpLink(ev) {
        const msg = 'Hello, I would like to RSVP for "' + ev.title + '" on ' + ev.date +
            (ev.venue ? ' at ' + ev.venue : '') + '. — via ctngqobe website';
        return 'https://wa.me/' + (window.SITE_CONFIG.WHATSAPP || '') + '?text=' + encodeURIComponent(msg);
    }

    function card(ev) {
        const d = new Date(ev.date + 'T00:00:00');
        const day = isNaN(d) ? '?' : d.getDate();
        const mon = isNaN(d) ? '' : MONTHS[d.getMonth()];
        const yr = isNaN(d) ? '' : d.getFullYear();
        return '' +
        '<article class="live-event-card">' +
            '<div class="lec-date"><span class="lec-day">' + day + '</span><span class="lec-mon">' + mon + ' ' + yr + '</span></div>' +
            '<div class="lec-body">' +
                (ev.category ? '<span class="lec-cat">' + esc(ev.category) + '</span>' : '') +
                '<h3>' + esc(ev.title) + '</h3>' +
                '<p class="lec-meta">' +
                    (ev.time ? '<i class="fas fa-clock"></i> ' + esc(fmtTime(ev.time)) + ' &nbsp; ' : '') +
                    ((ev.venue || ev.town) ? '<i class="fas fa-map-marker-alt"></i> ' + esc([ev.venue, ev.town].filter(Boolean).join(', ')) : '') +
                '</p>' +
                (ev.description ? '<p class="lec-desc">' + esc(ev.description) + '</p>' : '') +
                '<div class="lec-actions">' +
                    (ev.rsvp ? '<a class="btn btn-primary lec-btn" target="_blank" rel="noopener" href="' + rsvpLink(ev) + '"><i class="fab fa-whatsapp"></i> RSVP on WhatsApp</a>' : '') +
                    '<a class="btn btn-secondary lec-btn" download="' + esc(ev.title || 'event') + '.ics" href="' + makeICS(ev) + '"><i class="fas fa-calendar-plus"></i> Add to Calendar</a>' +
                '</div>' +
            '</div>' +
        '</article>';
    }

    function render(events) {
        const grid = document.getElementById('live-events-grid');
        const badge = document.getElementById('live-mode-badge');
        if (!grid) return;

        if (badge) {
            badge.textContent = EventsData.mode === 'live' ? 'LIVE — updates in real time' : 'DEMO MODE — sample events on this device';
            badge.className = 'live-badge ' + (EventsData.mode === 'live' ? 'live-badge-on' : 'live-badge-demo');
        }

        const today = new Date().toISOString().slice(0, 10);
        const upcoming = events.filter(function (e) { return e.date >= today; });
        const past = events.filter(function (e) { return e.date < today; }).reverse();

        if (!upcoming.length && !past.length) {
            grid.innerHTML = '<p class="lec-empty">No events published yet. New tribute concerts, workshops and gatherings will appear here as soon as they are announced.</p>';
            return;
        }

        let html = upcoming.map(card).join('');
        if (past.length) {
            html += '<h3 class="lec-past-heading">Recently held</h3>' + past.slice(0, 3).map(card).join('');
        }
        grid.innerHTML = html;
    }

    document.addEventListener('DOMContentLoaded', function () {
        EventsData.init().then(function () {
            EventsData.subscribe(render);
        }).catch(function (err) {
            console.error(err);
            const grid = document.getElementById('live-events-grid');
            if (grid) grid.innerHTML = '<p class="lec-empty">Events could not be loaded right now. Please try again later.</p>';
        });
    });
})();
