import { BaseComponent } from './BaseComponent';

/** Bar shown at the top of the page after cart and wishlist actions. */
export class Notification extends BaseComponent {
  readonly success = this.page.locator('#bar-notification.success');
  readonly error = this.page.locator('#bar-notification.error');
}
