package com.coremedia.blueprint.bulkoperations.studio.bulk;

import com.coremedia.cap.content.Content;

import java.util.ArrayList;
import java.util.List;

public class BulkOperationsResponse {
  private String errorCode;
  private final List<Content> modifiedContents = new ArrayList<Content>();
  private final List<Content> skippedContents = new ArrayList<Content>();

  public String getErrorCode() {
    return errorCode;
  }

  public void setErrorCode(String errorCode) {
    this.errorCode = errorCode;
  }

  public List<Content> getModifiedContents() {
    return modifiedContents;
  }

  /**
   * Contents that could not be updated, e.g. because they are checked out by another user.
   */
  public List<Content> getSkippedContents() {
    return skippedContents;
  }
}
