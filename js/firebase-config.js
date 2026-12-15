/* Firebase settings for syncing course progress between devices. This is the same
   Firebase project as the game guides (ewfulgham-guides), with the courses kept in
   their own part of each account. These values aren't secret: every visitor's browser
   gets them. The database rules (database.rules.json in the guides repo) are what keep
   each person's progress private to their own Google account. */
window.JSC = window.JSC || {};
JSC.firebaseConfig = {
  apiKey: "AIzaSyB1WKWGJT4G6on_PGfuyYkCtl0guYKiNkQ",
  authDomain: "ewfulgham-guides.firebaseapp.com",
  databaseURL: "https://ewfulgham-guides-default-rtdb.firebaseio.com",
  projectId: "ewfulgham-guides",
  appId: "1:942741436059:web:fa44b9c3de536900b5b83e"
};
