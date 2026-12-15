self.addEventListener("push", function (e) {
  var d = {};
  try { d = e.data.json().data || {}; } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.title || "Velorix AI", { body: String(d.body || "").slice(0, 200), data: d.url || "/home.html" }));
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  /* सिर्फ़ अपनी ही साइट का लिंक खुलेगा */
  var url = self.location.origin + "/home.html";
  try { var u = new URL(e.notification.data, self.location.origin); if (u.origin === self.location.origin) url = u.href; } catch (x) {}
  e.waitUntil(clients.openWindow(url));
});
