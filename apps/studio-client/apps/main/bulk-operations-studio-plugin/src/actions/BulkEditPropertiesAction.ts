import RemoteServiceMethodResponse from "@coremedia/studio-client.client-core/data/impl/RemoteServiceMethodResponse";
import MessageBoxWindow from "@jangaroo/ext-ts/window/MessageBox";
import { as } from "@jangaroo/runtime";
import Config from "@jangaroo/runtime/Config";
import BulkOperations_properties from "../BulkOperations_properties";
import BulkOperationAction from "./BulkOperationAction";

interface BulkEditPropertiesActionConfig
  extends Config<BulkOperationAction>,
    Partial<Pick<BulkEditPropertiesAction, "updates">> {}

/**
 * Bulk operation to update multiple properties of the selected items at once.
 * Each update is an object { property: string, mode: "set" | "clear" | "add" | "replace", value: any }.
 */
class BulkEditPropertiesAction extends BulkOperationAction {
  declare Config: BulkEditPropertiesActionConfig;

  updates: Array<any> = null;

  constructor(config: Config<BulkEditPropertiesAction> = null) {
    super(config);
    this.updates = config.updates;
  }

  protected override execBulkOperation(): void {
    this.execRemoteAction("updateproperties", {
      selection: this.selection,
      updates: this.updates,
    });
  }

  protected override success(response: RemoteServiceMethodResponse): void {
    super.success(response);
    const json = response.getResponseJSON();
    const skipped = as(json.skippedContents, Array);
    if (!json.errorCode && skipped && skipped.length > 0) {
      MessageBoxWindow.getInstance().alert(
        BulkOperations_properties.bulk_edit_properties_skipped_title,
        BulkOperations_properties.bulk_edit_properties_skipped_text.replace("{0}", String(skipped.length)),
      );
    }
  }
}

export default BulkEditPropertiesAction;
