// Wires up the interactive examples on the Examples page. It doesn't register
// auro-dialog: the page that loads it does (demo/examples.html imports
// index.min.js), so the docs site can load this with its own copy of the
// component. Call initExamples() after the examples are in the page.
// The per-page scripts (index.js, design.js, customize.js) do the same for
// their own examples and also register the component.
import { initBasicExample } from "../apiExamples/basic";
import { initDecoupledExample } from "../apiExamples/decoupled";
import { initModalExample } from "../apiExamples/modal";
import { initPopoverAndDropdownExample } from "../apiExamples/popover-and-dropdown";
import { initSizeOptionsExample } from "../apiExamples/size-options";

export function initExamples(initCount) {
  // biome-ignore lint/style/noParameterAssign: legacy error handling
  initCount = initCount || 0;

  try {
    initBasicExample();
    initModalExample();
    initSizeOptionsExample();
    initDecoupledExample();
    initPopoverAndDropdownExample();
  } catch (_err) {
    if (initCount <= 20) {
      // setTimeout handles issue where content is sometimes loaded after the functions get called
      setTimeout(() => {
        initExamples(initCount + 1);
      }, 100);
    }
  }
}
