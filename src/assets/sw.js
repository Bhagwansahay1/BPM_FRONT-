self.addEventListener("push", function (event) {
  console.log('push event listner:- ', event)
  let data = {};

  try {
    data = event?.data?.json(); // try parse JSON
  } catch (e) {
    data = { title: "Notification", body: 'Hello' }; // fallback for plain text
  }

  self.registration.showNotification(data.title, {
    body: data.body,
    icon: data.icon || "/assets/images/chatIcon.png",
  });
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  event.waitUntil(
    clients.openWindow("/") // e.g. redirect user to home or chat page
  );
});