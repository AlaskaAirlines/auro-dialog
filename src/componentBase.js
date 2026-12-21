// Copyright (c) 2024 Alaska Airlines. All right reserved. Licensed under the Apache-2.0 license
// See LICENSE in the project root for license information.

// ---------------------------------------------------------------------

/* eslint-disable jsdoc/no-undefined-types, lit-a11y/click-events-have-key-events, jsdoc/require-description-complete-sentence, lit/binding-positions, lit/no-invalid-html, prefer-destructuring, max-lines */

import { LitElement } from "lit";
import { classMap } from "lit/directives/class-map.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { html } from "lit/static-html.js";

import { AuroDependencyVersioning } from "@aurodesignsystem/auro-library/scripts/runtime/dependencyTagVersioning.mjs";
import { FocusTrap } from "@aurodesignsystem/auro-library/scripts/runtime/FocusTrap/index.mjs";
import AuroFloatingUI from "@aurodesignsystem/auro-library/scripts/runtime/floatingUI.mjs";
import AuroLibraryRuntimeUtils from "@aurodesignsystem/auro-library/scripts/utils/runtimeUtils.mjs";
import { AuroButton } from "@aurodesignsystem/auro-button/class";
import { AuroIcon } from "@aurodesignsystem/auro-icon/class";

import buttonVersion from "./buttonVersion.js";
import iconVersion from "./iconVersion.js";

import colorCss from "./styles/color.scss";
import styleCss from "./styles/style.scss";
import styleUnformattedCss from "./styles/style-unformatted.scss";
import tokensCss from "./styles/tokens.scss";

const MOBILE_BREAKPOINT = '--ds-grid-breakpoint-md';
/**
 * @slot header - Text for the dialog's heading, which also names the dialog for screen readers. Isn't shown when `unformatted` is set. {@category ui}
 * @slot content - Content for the body of the dialog. {@category ui}
 * @slot footer - Action buttons for the dialog, such as Close. A `modal` dialog needs a button here, because it has no close button. Isn't shown when `unformatted` is set. {@category ui}
 * @slot ariaLabel.dialog.close - Text screen readers read for the close button, for example "Close dialog". Defaults to "Close". Has no effect when `modal` is set, because a modal dialog has no close button. {@category a11y}
 * @event {Event} toggle - Fires when the dialog closes.
 * @event {CustomEvent<{ expanded: boolean; eventType: string; }>} auroDialog-toggled - Fires when the dialog opens or closes. The event's `detail` has `expanded`, which is true when the dialog is open, and `eventType`, the reason the dialog changed, such as `click` or `keydown`. `eventType` is `unknown` when no reason is given.
 * @cssprop --ds-auro-dialog-container-color - Background color of the dialog window.
 * @cssprop --ds-auro-dialog-text-color - Color of the text in the dialog.
 * @cssprop --ds-auro-dialog-boxshadow-color - Shadow around the dialog window on desktop.
 * @cssprop --ds-auro-dialog-overlay-open-background-color - Color of the backdrop behind a non-modal dialog.
 * @cssprop --ds-auro-dialog-overlay-modal-background-color - Color of the backdrop behind a modal dialog.
 * @csspart close-button - The close button in the dialog header. Isn't rendered when `modal` is set.
 * @csspart dialog-overlay - Deprecated: Use `--ds-auro-dialog-overlay-modal-background-color` or `--ds-auro-dialog-overlay-open-background-color` instead.
 * @csspart dialog - The dialog window.
 * @csspart dialog-header - The header region, which holds the `header` slot and the close button. Isn't rendered when `unformatted` is set.
 * @csspart dialog-content - The body region that holds the `content` slot. Isn't rendered when `unformatted` is set.
 * @csspart dialog-footer - The footer region that holds the `footer` slot. Isn't rendered when `unformatted` is set.
 */
export default class ComponentBase extends LitElement {
  constructor() {
    super();

    this._initializeDefaults();
  }

  _initializeDefaults() {
    this.modal = false;
    this.unformatted = false;
    this.closeButtonAppearance = 'default';

    this.isPopoverVisible = false;
    this.isBibFullscreen = false;
    this.floater = new AuroFloatingUI(this, 'dialog');

    /**
     * @private
     * True once _teardown() has released the floater and nothing has rewired
     * it. Read by connectedCallback() to rewire a remounted dialog, and by
     * _teardown() to stay idempotent.
     */
    this._floaterTornDown = false;

    const versioning = new AuroDependencyVersioning();

    /**
     * @private
     */
    this.buttonTag = versioning.generateTag(
      "auro-button",
      buttonVersion,
      AuroButton,
    );

    /**
     * @private
     */
    this.iconTag = versioning.generateTag("auro-icon", iconVersion, AuroIcon);

    /**
     * @private
     */
    this.runtimeUtils = new AuroLibraryRuntimeUtils();
  }

  static get properties() {
    return {

      /**
       * Sets the close button's color. Use `inverse` for a light button over dark content, such as a dark image in an unformatted dialog. Has no effect when `modal` is set.
       * @type {'default'|'inverse'}
       * @default 'default'
       * @category ui
       */
      closeButtonAppearance: {
        type: String,
        attribute: 'close-button-appearance',
        reflect: true
      },

      /**
       * Sets the large size, which is the default. Add `lg` with `sm` or `md` to use the large size on mobile and the smaller size on desktop. Has no effect on its own.
       * @category ui
       */
      lg: {
        type: Boolean,
        reflect: true
      },

      /**
       * Sets the medium size. Add `lg` with `md` to use the large size on mobile and the medium size on desktop.
       * @category ui
       */
      md: {
        type: Boolean,
        reflect: true
      },

      /**
       * Requires people to take an explicit action to close the dialog. The close button is hidden, and `Esc` and clicks outside the dialog don't close it, so add a button in the `footer` slot that closes it. Use it only when people must decide or acknowledge something before continuing.
       * @category behavior
       */
      modal: { type: Boolean },

      /**
       * Deprecated: Use `close-button-appearance="inverse"` instead.
       * Sets the close button to a light color for use on dark backgrounds.
       * @deprecated Use `close-button-appearance="inverse"` instead.
       * @category ui
       */
      onDark: {
        type: Boolean,
        reflect: true,
        attribute: 'ondark'
      },

      /**
       * Shows the dialog. Remove the `open` attribute or set the property to `false` to hide it.
       * @category behavior
       */
      isPopoverVisible: {
        type: Boolean,
        reflect: true,
        attribute: 'open'
      },

      /**
       * If true, the dialog bib is in fullscreen mode.
       * @private
       */
      isBibFullscreen: {
        type: Boolean,
        reflect: true,
        attribute: 'isbibfullscreen'
      },

      /**
       * Sets the small size, the narrowest on desktop and the shortest on mobile. Add `lg` with `sm` to use the large size on mobile and the small size on desktop.
       * @category ui
       */
      sm: {
        type: Boolean,
        reflect: true
      },

      /**
       * Sets a fallback element to focus when the dialog closes. Focus returns to the element that was active when the dialog opened, and uses `triggerElement` only when no element was active.
       * @type {HTMLElement}
       * @category a11y
       */
      triggerElement: {
        type: Object,
        attribute: false
      },

      /**
       * Removes the built-in header, content, and footer layout so the `content` slot fills the dialog edge to edge. The close button is still shown unless `modal` is set.
       * @category ui
       */
      unformatted: {
        type: Boolean,
        reflect: true
      }
    };
  }

  /**
   * Shows the dialog when set to `true` and hides it when set to `false`. Reads as `true` while the dialog is open.
   * @type {boolean}
   * @category behavior
   */
  get open() {
    return this.isPopoverVisible;
  }

  set open(value) {
    this.isPopoverVisible = Boolean(value);
  }

  /**
   * @ignore
   */
  get floaterConfig() {
    if (!ComponentBase._mobileBreakpointValue) {
      const docStyle = getComputedStyle(document.documentElement);
      ComponentBase._mobileBreakpointValue = docStyle.getPropertyValue(MOBILE_BREAKPOINT).trim();
    }
    return {
      prefix: 'auroDialog',
      fullscreenBreakpoint: ComponentBase._mobileBreakpointValue,
     };
  }

  get behavior() {
    return 'dialog';
  }

  firstUpdated() {
    // Add the tag name as an attribute if it is different than the component name
    this.runtimeUtils.handleComponentTagRename(this, "auro-dialog");

    const slot = this.shadowRoot.querySelector("#footer");
    const slotWrapper = this.shadowRoot.querySelector("#footerWrapper");

    this.dialog = this.shadowRoot.getElementById("dialog");

    if (!this.unformatted && slot.assignedNodes().length === 0) {
      slotWrapper.classList.remove("dialog-footer");
    }

    this._configureFloater();

    // Forward FloatingUI toggle event to backward-compatible 'toggle' event
    this.addEventListener('auroDialog-toggled', (event) => {
      if (!event.detail.expanded) {
        this.dispatchToggleEvent();
      }
    });

    // Defense-in-depth for the native ESC/cancel event. In practice neither
    // branch fires today: auro-library's floatingUI binds its own document-level
    // keydown handler, which closes a non-modal dialog via hideBib("keydown")
    // and, for a modal, swallows the keystroke with preventDefault() +
    // stopImmediatePropagation() before the platform CloseWatcher ever sees it
    // (AB#1613688). This listener is kept rather than deleted because it is the
    // component-side guarantee that a modal never self-closes on ESC: if the
    // library stops swallowing, the platform `cancel` would otherwise close a
    // modal dialog, which is exactly the behavior `modal` exists to prevent.
    this.dialog.addEventListener('cancel', (e) => {
      e.preventDefault();
      if (!this.modal) {
        this.hide();
      }
    });

    // Clicks that land directly on the <dialog> element (not on a child) are
    // backdrop clicks. With the dialog in the top layer the ::backdrop sits above
    // the deprecated overlay div, so this listener replaces the overlay div's
    // click handler for backdrop-area interactions.
    this.dialog.addEventListener('click', (e) => {
      if (e.target !== this.dialog) {
        return;
      }
      if (this.modal) {
        return; // Modal drawers require an explicit action to close.
      }
      if (AuroFloatingUI.topOpeningFloatingUI !== this.floater) {
        return; // there is another floatingUI that is currently visible, so ignore backdrop clicks on this one
      }
      this.hide();
    });
  }

  /**
   * Called after the element's properties change and the DOM updates.
   * @param {Map<string, any>} changedProperties - A map of the properties that changed, with their previous values.
   * @returns {void}
   */
  updated(changedProperties) {
    this.floater.handleUpdate(changedProperties);

    if (changedProperties.has('isPopoverVisible')) {
      if (this.isPopoverVisible) {
        if (!this.floater.showing) {
          this.show();
        }
      } else {
        if (this.floater.showing) {
          this.hide();
        }
      }
    }

    if (changedProperties.has('triggerElement')) {
      this._configureFloater();
    }
  }

  /**
   * @private
   * Wires the floater to this element and records that it is live, so a later
   * reconnect can tell a torn-down floater from one that never lost its wiring.
   * @returns {void}
   */
  _configureFloater() {
    this._floaterTornDown = false;
    this.floater.configure(this, this.floaterConfig.prefix);
  }

  connectedCallback() {
    super.connectedCallback();

    // Lit does not re-run firstUpdated() on reconnect, so without this a host
    // that removes and re-inserts the dialog across separate tasks — Vue
    // <keep-alive>, caching tab/accordion hosts, virtualized lists, or anything
    // that parks the node in a DocumentFragment in one task and inserts it in
    // the next — gets back a dead element: _teardown() dropped the trigger
    // listeners, ran element.cleanup(), tore down autoUpdate and released the
    // page scroll lock, and nothing rewired any of it.
    //
    // Only re-configure when a teardown actually ran. On the normal first
    // connect the flag is false and firstUpdated() owns the single configure
    // call; on a same-task DOM move the deferred teardown never runs, so the
    // flag stays false here too and the move is still a no-op.
    if (this.hasUpdated && this._floaterTornDown) {
      this._configureFloater();
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();

    // A same-document DOM move (appendChild of an already-parented node) fires
    // disconnectedCallback and reconnects within the same task. Defer the
    // teardown one microtask and bail if the element came back, so a reparent
    // does not dismantle a dialog that is still open: floater.disconnect()
    // releases the page scroll lock and tears down autoUpdate, which would
    // leave the dialog visible over a scrollable page with nothing left to
    // re-lock it — the AB#1625424 symptom returning by a different route.
    //
    // A host that removes and re-inserts across tasks (not a move) is treated
    // as a real unmount, which is the correct reading of that sequence.
    queueMicrotask(() => {
      if (this.isConnected) {
        return;
      }
      this._teardown();
    });
  }

  /**
   * @private
   * Releases everything the dialog owns outside its own shadow root.
   * Split out of disconnectedCallback so a DOM move can skip it.
   *
   * Idempotent: a repeated disconnect in the same task must not invoke
   * floater.disconnect() twice, and connectedCallback() reads the same flag to
   * decide whether the floater needs rewiring.
   * @returns {void}
   */
  _teardown() {
    if (this._floaterTornDown) {
      return;
    }
    this._floaterTornDown = true;

    if (this._hidePopoverTimerId) {
      clearTimeout(this._hidePopoverTimerId);
      this._hidePopoverTimerId = undefined;
    }
    if (this._focusFallbackTimerId) {
      clearTimeout(this._focusFallbackTimerId);
      this._focusFallbackTimerId = undefined;
    }
    if (this.focusTrap) {
      this.focusTrap.disconnect();
      this.focusTrap = undefined;
    }
    this._focusTrapActivated = false;
    this.floater.disconnect();
  }

  /**
   * @private
   * @returns {void}
   */
  openDialog() {
    this.defaultTrigger = document.activeElement || this.triggerElement;

    if (this._hidePopoverTimerId) {
      clearTimeout(this._hidePopoverTimerId);
      this._hidePopoverTimerId = undefined;
    }

    if (this.modal) {
      this.dialog.showModal();
    } else {
      this.dialog.showPopover();
    }

    if (this._focusFallbackTimerId) {
      clearTimeout(this._focusFallbackTimerId);
      this._focusFallbackTimerId = undefined;
    }
    if (this.focusTrap) {
      this.focusTrap.disconnect();
    }

    this.focusTrap = new FocusTrap(this.dialog);
    this._focusTrapActivated = false;

    // Fallback: if transitionend never fires (dialog mounted already-open,
    // reduced motion, or interrupted transition), engage the focus trap after
    // the transition duration elapses. 350ms = CSS open transition (300ms in
    // style.scss) + 50ms buffer.
    this._focusFallbackTimerId = setTimeout(() => {
      this._focusFallbackTimerId = undefined;
      if (this.isPopoverVisible && this.focusTrap && !this._focusTrapActivated) {
        this.focusTrap.focusFirstElement();
        this._focusTrapActivated = true;
      }
    }, 350);
  }

  /**
   * Cancels the focus-trap fallback timer (if pending) and moves focus into
   * the dialog once the open CSS transition completes. No-ops when the
   * fallback timer already activated the trap (_focusTrapActivated === true).
   * @private
   */
  onDialogTransitionEnd() {
    if (this._focusFallbackTimerId) {
      clearTimeout(this._focusFallbackTimerId);
      this._focusFallbackTimerId = undefined;
    }
    if (this.isPopoverVisible && this.focusTrap && !this._focusTrapActivated) {
      this.focusTrap.focusFirstElement();
      this._focusTrapActivated = true;
    }
  }

  /**
   * @private
   * @returns {void}
   */
  closeDialog() {
    if (this._focusFallbackTimerId) {
      clearTimeout(this._focusFallbackTimerId);
      this._focusFallbackTimerId = undefined;
    }
    this._focusTrapActivated = false;

    if (this.focusTrap) {
      this.focusTrap.disconnect();
      this.focusTrap = undefined;
    }

    if (this.modal) {
      // Dialog spec: close() immediately so the top-layer focus restriction is
      // lifted before we attempt to restore focus to the trigger.
      if (this.dialog?.open) {
        this.dialog.close();
      }
    } else {
      // Popover spec: delay hidePopover() so the dialog stays in the top layer
      // during the CSS close animation before leaving it.
      if (!this._hidePopoverTimerId) {
        this._hidePopoverTimerId = setTimeout(() => {
          this.dialog?.hidePopover?.();
          this._hidePopoverTimerId = undefined;
        }, 300);
      }
    }

    if (this.defaultTrigger) {
      this.defaultTrigger.focus();
      this.defaultTrigger = undefined;
    }
  }

  /**
   * @private
   * @returns {void}
   */
  dispatchToggleEvent() {
    const toggleEvent = new Event("toggle", {
      bubbles: true,
      cancelable: false
    });

    this.dispatchEvent(toggleEvent);
  }

  /**
   * @private
   * @returns {void}
   */
  handleCloseButtonClick() {
    this.hide();
  }

  /**
   * Moves focus to the dialog.
   * @private
   * @returns {void}
   */
  focus() {
    if (this.isPopoverVisible) {
      this.dialog.focus();
    }
  }

  /**
   * Opens the dialog.
   * @returns {void}
   */
  show() {
    this.floater.showBib();
    this.openDialog();
  }

  /**
   * Closes the dialog.
   * @returns {void}
   */
  hide() {
    this.floater.hideBib();
    this.closeDialog();
  }

  static get styles() {
    return [styleCss, styleUnformattedCss, colorCss, tokensCss];
  }

  /**
   * @private
   * @returns {TemplateResult} - The close button template.
   */
getCloseButton() {
  return this.modal
    ? html``
    : html`
      <${this.buttonTag}
        aria-label="${this.runtimeUtils.getSlotText(this, 'ariaLabel.dialog.close') || 'Close'}"
        variant="ghost"
        shape="circle"
        size="sm"
        appearance=${this.hasAttribute("ondark") ? 'inverse' : this.closeButtonAppearance}
        class="dialog-header--action"
        id="dialog-close"
        @click="${this.handleCloseButtonClick}"
        part="close-button"
      >
        <${this.iconTag} customColor category="interface" name="x-lg"></${this.iconTag}>
      </${this.buttonTag}>
    `;
  }

  render() {
    const classes = {
      dialogOverlay: true,
      "dialogOverlay--modal": this.modal && this.isPopoverVisible,
      "dialogOverlay--open": this.isPopoverVisible,
      util_displayHidden: !this.isPopoverVisible,
    };
    const wrapperClasses = {
      dialog: true,
      wrapper: true,
      "dialog--open": this.isPopoverVisible,
    };

    return html`
      <!-- Hidden slot for close button aria-label -->
      <slot name="ariaLabel.dialog.close" hidden @slotchange=${this.requestUpdate}></slot>

      <!-- @deprecated dialog-overlay: backdrop styling is now provided by ::backdrop on the dialog element.
           Retained for backward compatibility; part="dialog-overlay" remains available for custom CSS. -->
      <div class="${classMap(classes)}" id="dialog-overlay" part="dialog-overlay"></div>

      <div id="bib" class="bib">
        <dialog
          id="dialog"
          popover="${ifDefined(this.modal ? undefined : 'manual')}"
          class="container"
          aria-labelledby="dialog-header"
          aria-describedby="dialog-content">
          <div class="${classMap(wrapperClasses)}"
          part="dialog"
          @transitionend="${this.onDialogTransitionEnd}">
            ${
              this.unformatted
                ? html`
              <slot name="content"></slot>
              ${this.getCloseButton()}
            `
                : html`
              <div class="dialog-header" part="dialog-header">
                <h1 class="heading heading-lg util_stackMarginNone--top" id="dialog-header">
                  <slot name="header">Default header...</slot>
                </h1>
                ${this.getCloseButton()}
              </div>
              <div id="dialog-content" class="dialog-content body-default" part="dialog-content">
                <slot name="content"></slot>
              </div>
              <div class="dialog-footer" id="footerWrapper" part="dialog-footer">
                <slot name="footer" id="footer"></slot>
              </div>
            `
            }
          </div>
        </dialog>
      </div>
    `;
  }
}
