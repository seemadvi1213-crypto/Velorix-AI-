self.addEventListener("push", function (e) {
  var d = {};
  try { d = e.data.json().data || {}; } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.title || "Velorix AI", { body: d.body || "", data: d.url || "/home.html" }));
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  e.waitUntil(clients.openWindow(e.notification.data));
});
