# Quran club: public page and management prototype

Host everything in `dist/`: `index.html` is the public page, `app.html` the platform, `logo.png` the picture shown when the link is shared. Both pages also open offline with a double-click if they stay in the same folder.

**The platform is a demo.** Its data is invented and saved only in each visitor's browser. There is no server or real security, so never enter real students.
Demo password for all accounts: `demo` (`admin@nadi.example`, `kamel@nadi.example`; students use their registration number).

- Club details on the public page (phone, address, hours, domain): fill in `src/club.json`. Empty ones show a dashed "to be added" note.
- After any change in `src/`: `npm install` once, then `npm run build`.
- Guide text: `src/js/help.js`. After a design change, `npm run help` retakes its screenshots (needs Chrome).
