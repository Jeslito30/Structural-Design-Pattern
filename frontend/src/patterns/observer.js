// Subscription System (Observer Pattern)

export class Observer {
  update(event) {
    throw new Error('update() must be implemented');
  }
}

export class Subscriber extends Observer {
  constructor(id, name) {
    super();
    this.id = id;
    this.name = name;
    this.notifications = [];
  }

  update(event) {
    this.notifications.push({
      ...event,
      timestamp: new Date(),
      read: false
    });
  }

  getNotifications() {
    return this.notifications;
  }

  getUnreadCount() {
    return this.notifications.filter(n => !n.read).length;
  }

  markAsRead(notificationId) {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification) {
      notification.read = true;
    }
  }

  markAllAsRead() {
    this.notifications.forEach(n => n.read = true);
  }
}

export class Observable {
  constructor() {
    this.observers = [];
  }

  subscribe(observer) {
    if (!this.observers.includes(observer)) {
      this.observers.push(observer);
      return true;
    }
    return false;
  }

  unsubscribe(observer) {
    const index = this.observers.indexOf(observer);
    if (index > -1) {
      this.observers.splice(index, 1);
      return true;
    }
    return false;
  }

  notify(event) {
    this.observers.forEach(observer => observer.update(event));
  }
}

export class Channel extends Observable {
  constructor(id, name, description) {
    super();
    this.id = id;
    this.name = name;
    this.description = description;
    this.mediaItems = [];
  }

  uploadMedia(media) {
    this.mediaItems.push(media);
    
    // Notify all subscribers
    this.notify({
      id: `notif-${Date.now()}`,
      type: 'new_upload',
      channelId: this.id,
      channelName: this.name,
      media: media,
      message: `New upload in ${this.name}: ${media.title}`
    });
  }

  getSubscriberCount() {
    return this.observers.length;
  }
}

export class SubscriptionManager {
  constructor() {
    this.channels = new Map();
    this.subscriber = null;
  }

  setSubscriber(subscriber) {
    this.subscriber = subscriber;
  }

  addChannel(channel) {
    this.channels.set(channel.id, channel);
  }

  subscribe(channelId) {
    const channel = this.channels.get(channelId);
    if (channel && this.subscriber) {
      return channel.subscribe(this.subscriber);
    }
    return false;
  }

  unsubscribe(channelId) {
    const channel = this.channels.get(channelId);
    if (channel && this.subscriber) {
      return channel.unsubscribe(this.subscriber);
    }
    return false;
  }

  isSubscribed(channelId) {
    const channel = this.channels.get(channelId);
    return channel && this.subscriber && channel.observers.includes(this.subscriber);
  }

  getSubscribedChannels() {
    const subscribed = [];
    for (const channel of this.channels.values()) {
      if (channel.observers.includes(this.subscriber)) {
        subscribed.push(channel);
      }
    }
    return subscribed;
  }
}
