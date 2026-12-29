import {ChevronDown, Smartphone} from "lucide-react";

export function InstallHelp(){
  return <details className="install-help">
    <summary><Smartphone size={18} aria-hidden="true"/><span>Add Rhythm to your Home Screen</span><ChevronDown className="install-chevron" size={16} aria-hidden="true"/></summary>
    <div className="install-help-body">
      <p>Open your workspace on your phone first, then follow the steps for your browser.</p>
      <h3>iPhone · Safari</h3>
      <ol><li>Open the Share menu.</li><li>Choose <strong>Add to Home Screen</strong>.</li><li>Enable <strong>Open as Web App</strong> if shown, then tap <strong>Add</strong>.</li></ol>
      <h3>Android · Chrome</h3>
      <ol><li>Open the three-dot menu.</li><li>Choose <strong>Install app</strong> or <strong>Add to Home screen</strong>, if available.</li><li>Confirm the installation or shortcut.</li></ol>
      <p>Open Rhythm from its new icon. You may need to sign in again. Installation depends on your browser, and Rhythm still needs an internet connection to sync your tasks.</p>
    </div>
  </details>;
}
