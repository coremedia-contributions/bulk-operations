package com.coremedia.blueprint.bulkoperations.studio.bulk;

import com.coremedia.cap.common.CapPropertyDescriptor;
import com.coremedia.cap.common.CapPropertyDescriptorType;
import com.coremedia.cap.common.CapStructHelper;
import com.coremedia.cap.common.IdHelper;
import com.coremedia.cap.common.descriptors.StringPropertyDescriptor;
import com.coremedia.cap.content.Content;
import com.coremedia.cap.struct.Struct;
import com.coremedia.cap.struct.StructBuilder;
import com.coremedia.cap.util.CapStructUtil;
import com.coremedia.rest.cap.config.StudioConfigurationProperties;
import com.coremedia.rest.cap.content.convert.DatePropertyConverter;
import com.coremedia.xml.Markup;
import com.coremedia.xml.MarkupFactory;
import edu.umd.cs.findbugs.annotations.NonNull;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.*;


@RestController
@Configuration
@RequestMapping(value = "bulkoperations", produces = MediaType.APPLICATION_JSON_VALUE)
public class BulkOperationsResource {

  private static final String LOCALE = "locale";

  /**
   * Properties that may be changed with the "Bulk Edit Properties" dialog.
   * Keep in sync with BulkEditPropertyDefinitions in the Studio client.
   */
  private static final Set<String> BULK_EDIT_PROPERTIES = Set.of(
          "title", "teaserTitle", "keywords", "htmlTitle", "htmlDescription", "alt", "copyright",
          "validFrom", "validTo", "reviewDate", "subjectTaxonomy", "locationTaxonomy", "notSearchable",
          // entries of the localSettings struct: "<struct property>.<key>"
          "localSettings.deliveryChannelVisibility", "localSettings.channels", "localSettings.regions");

  /**
   * String properties holding a comma separated list, which support the "append" mode.
   * Keep in sync with BulkEditPropertyDefinitions (appendable) in the Studio client.
   */
  private static final Set<String> APPENDABLE_PROPERTIES = Set.of("keywords");

  private static final String MODE_CLEAR = "clear";
  private static final String MODE_ADD = "add";
  private static final String MODE_APPEND = "append";
  private static final String LIST_SEPARATOR = ",";

  @PostMapping(value = "tag", consumes = MediaType.APPLICATION_JSON_VALUE)
  @SuppressWarnings("unchecked")
  public BulkOperationsResponse bulkTag(@RequestBody @NonNull Map<String, Object> json) {
    List<Content> selection = (List<Content>) json.get("selection");
    List<Content> taxonomyItems = (List<Content>) json.get("taxonomyItems");
    boolean taxonomyCheckBoxValue = (Boolean) json.get("taxonomyCheckBoxValue");
    String taxonomyPropertyName = (String) json.get("taxonomyPropertyName");
    BulkOperationsResponse result = new BulkOperationsResponse();
    try {
      for (Content item : selection) {
        boolean wasCheckedOut = item.isCheckedOut();

        if (!wasCheckedOut || item.isCheckedOutByCurrentSession()) {

          if (!item.isCheckedOut()) {
            item.checkOut();
          }
          updateTags(taxonomyItems, taxonomyCheckBoxValue, taxonomyPropertyName, result, item);
          if (!wasCheckedOut) {
            item.checkIn();
          }
        }
      }
    } catch (Exception e) {
      result.setErrorCode(e.getMessage());
      for (Content item : selection) {
        item.revert();
      }
    }
    return result;
  }

  @PostMapping(value = "addorupdatereferences", consumes = MediaType.APPLICATION_JSON_VALUE)
  @SuppressWarnings("unchecked")
  public BulkOperationsResponse addOrUpdateReferences(@RequestBody @NonNull Map<String, Object> json) {
    List<Content> selection = (List<Content>) json.get("selection");
    List<String> references = (List<String>) json.get("references");
    boolean overrideValue = (Boolean) json.get("overrideValue");
    BulkOperationsResponse result = new BulkOperationsResponse();
    try {
      for (Content item : selection) {
        boolean wasCheckedOut = item.isCheckedOut();

        if (!wasCheckedOut || item.isCheckedOutByCurrentSession()) {

          if (!item.isCheckedOut()) {
            item.checkOut();
          }
          if (references != null && !references.isEmpty()) {
            Struct localSettings = item.getStruct("localSettings");
            StructBuilder builder;
            if (localSettings == null) {
              localSettings = item.getRepository().getConnection().getStructService().emptyStruct();
            }
            builder = localSettings.builder();
            if (!CapStructUtil.hasPropertyDescriptor(localSettings, "commerce")) {
              builder.declareStruct("commerce", item.getRepository().getConnection().getStructService().emptyStruct());
            }
            builder.enter("commerce");

            if (builder.getDescriptor("references") == null) {
              builder.declareStrings("references", Integer.MAX_VALUE, Collections.emptyList());
              localSettings = builder.build();
            }
            if (overrideValue) {
              builder.set("references", references);
            } else {
              List<String> existingElements = new ArrayList<>(localSettings.getStruct("commerce").getStrings("references"));
              existingElements.addAll(references);
              builder.set("references", existingElements);
            }
            Struct newStruct = builder.build();
            item.set("localSettings", newStruct);
          } else if (overrideValue) {
            Struct localSettings = item.getStruct("localSettings");
            if (localSettings != null && CapStructUtil.hasPropertyDescriptor(localSettings, "commerce")) {
              Struct newStruct = localSettings.builder().enter("commerce").remove("references").build();
              item.set("localSettings", newStruct);
            }
          }
          if (!wasCheckedOut) {
            item.checkIn();
          }
        }
      }
    } catch (Exception e) {
      result.setErrorCode(e.getMessage());
      for (Content item : selection) {
        item.revert();
      }
    }
    return result;
  }

  @PostMapping(value = "searchandreplace", consumes = MediaType.APPLICATION_JSON_VALUE)
  @SuppressWarnings("unchecked")
  public BulkOperationsResponse searchAndReplace(@RequestBody @NonNull Map<String, Object> json) throws Exception {
    List<Content> selection = (List<Content>) json.get("selection");
    String searchFor = (String) json.get("searchFor");
    String replaceWith = (String) json.get("replaceWith");
    Map<String, Boolean> properties = (Map<String, Boolean>) json.get("properties");
    BulkOperationsResponse result = new BulkOperationsResponse();
    try {
      for (Content item : selection) {
        boolean wasCheckedOut = item.isCheckedOut();
        boolean replacedProperty = false;

        if (!wasCheckedOut || item.isCheckedOutByCurrentSession()) {

          if (!item.isCheckedOut()) {
            item.checkOut();
          }
          for (Map.Entry<String, Boolean> entry : properties.entrySet()) {
            if (entry.getValue()) {
              Object prop = item.get(entry.getKey());
              if (prop instanceof String) {
                String stringProperty = (String) prop;
                stringProperty = stringProperty.replace(searchFor, replaceWith);
                item.set(entry.getKey(), stringProperty);
                result.getModifiedContents().add(item);
                replacedProperty = true;
              } else if (prop instanceof Markup) {
                Markup markupProperty = (Markup) prop;
                item.set(entry.getKey(), MarkupFactory.fromString(markupProperty.toString().replace(searchFor, replaceWith)));
                replacedProperty = true;
                result.getModifiedContents().add(item);
              }
            }
          }
          if (!replacedProperty) {
            item.revert();
          } else if (!wasCheckedOut) {
            item.checkIn();
          }
        }
      }
    } catch (Exception e) {
      result.setErrorCode(e.getMessage());
      for (Content item : selection) {
        item.revert();
      }
    }
    return result;
  }

  /**
   * Bulk-update the provided list of content with the provided locale.
   */
  @PostMapping(value = "updateValidity", consumes = MediaType.APPLICATION_JSON_VALUE)
  @SuppressWarnings("unchecked")
  public BulkOperationsResponse bulkUpdateValidity(@RequestBody @NonNull Map<String, Object> json, StudioConfigurationProperties studioConfigurationProperties) throws Exception {
    DatePropertyConverter datePropertyConverter = new DatePropertyConverter();
    datePropertyConverter.setTimeZones(studioConfigurationProperties.getTimeZones());
    datePropertyConverter.setDefaultTimeZone(studioConfigurationProperties.getDefaultTimeZone());

    List<Content> selection = (List<Content>) json.get("selection");

    String validFromStr = (String) json.get("validFrom");
    String validToStr = (String) json.get("validTo");

    BulkOperationsResponse result = new BulkOperationsResponse();
    try {
      Calendar validFrom = (validFromStr != null) ? datePropertyConverter.convertTimeString(validFromStr) : null;
      Calendar validTo = (validToStr != null) ? datePropertyConverter.convertTimeString(validToStr) : null;
      for (Content item : selection) {
        boolean wasCheckedOut = item.isCheckedOut();

        if (!wasCheckedOut || item.isCheckedOutByCurrentSession()) {

          if (!item.isCheckedOut()) {
            item.checkOut();
          }
          boolean modifiedFrom = updateValidity(item, "validFrom", validFrom);
          boolean modifiedTo = updateValidity(item, "validTo", validTo);
          if (modifiedFrom || modifiedTo) {
            result.getModifiedContents().add(item);
          }
          if (!wasCheckedOut) {
            item.checkIn();
          }
        }
      }
    } catch (Exception e) {
      result.setErrorCode(e.getMessage());
      for (Content item : selection) {
        if (item.isCheckedOut()) {
          item.revert();
        }
      }
    }

    return result;
  }


  /**
   * Bulk-update the provided list of content with the provided locale.
   */
  @PostMapping(value = "updatelocale", consumes = MediaType.APPLICATION_JSON_VALUE)
  @SuppressWarnings("unchecked")
  public BulkOperationsResponse bulkUpdateLocale(@RequestBody @NonNull Map<String, Object> json) throws Exception {
    List<Content> selection = (List<Content>) json.get("selection");
    String languageTag = (String) json.get("languageTag");

    BulkOperationsResponse result = new BulkOperationsResponse();
    try {
      Locale locale = Locale.forLanguageTag(languageTag);

      for (Content item : selection) {
        boolean wasCheckedOut = item.isCheckedOut();

        if (!wasCheckedOut || item.isCheckedOutByCurrentSession()) {

          if (!item.isCheckedOut()) {
            item.checkOut();
          }
          boolean modified = updateLocale(item, locale);
          if (modified) {
            result.getModifiedContents().add(item);
          }
          if (!wasCheckedOut) {
            item.checkIn();
          }
        }
      }
    } catch (Exception e) {
      result.setErrorCode(e.getMessage());
      for (Content item : selection) {
        item.revert();
      }
    }

    return result;
  }

  /**
   * Bulk-update multiple properties of the provided list of content at once.
   * Each content is checked out and in only once, so all changes end up in a single new version.
   * <p>
   * Request: {"selection": [...], "updates": [{"property": "title", "mode": "set|clear|add|replace|append", "value": ...}]}
   */
  @PostMapping(value = "updateproperties", consumes = MediaType.APPLICATION_JSON_VALUE)
  @SuppressWarnings("unchecked")
  public BulkOperationsResponse bulkUpdateProperties(@RequestBody @NonNull Map<String, Object> json,
                                                     StudioConfigurationProperties studioConfigurationProperties) {
    DatePropertyConverter datePropertyConverter = new DatePropertyConverter();
    datePropertyConverter.setTimeZones(studioConfigurationProperties.getTimeZones());
    datePropertyConverter.setDefaultTimeZone(studioConfigurationProperties.getDefaultTimeZone());

    List<Content> selection = (List<Content>) json.get("selection");
    List<Map<String, Object>> updates = (List<Map<String, Object>>) json.get("updates");

    BulkOperationsResponse result = new BulkOperationsResponse();
    if (selection == null || updates == null || updates.isEmpty()) {
      return result;
    }

    List<Content> checkedOutHere = new ArrayList<>();
    try {
      for (Content item : selection) {
        boolean wasCheckedOut = item.isCheckedOut();
        if (wasCheckedOut && !item.isCheckedOutByCurrentSession()) {
          result.getSkippedContents().add(item);
          continue;
        }
        if (!wasCheckedOut) {
          item.checkOut();
          checkedOutHere.add(item);
        }

        boolean modified = false;
        for (Map<String, Object> update : updates) {
          modified |= applyPropertyUpdate(item, update, datePropertyConverter);
        }

        if (modified) {
          result.getModifiedContents().add(item);
        }
        if (!wasCheckedOut) {
          if (modified) {
            item.checkIn();
          } else {
            item.revert(); // avoid empty versions
          }
          checkedOutHere.remove(item);
        }
      }
    } catch (Exception e) {
      result.setErrorCode(e.getMessage());
      for (Content item : checkedOutHere) {
        if (item.isCheckedOut()) {
          item.revert();
        }
      }
    }
    return result;
  }

  /**
   * Applies a single property update to the (checked out) content.
   *
   * @return <code>true</code> if the content has been modified
   */
  private boolean applyPropertyUpdate(@NonNull Content item, @NonNull Map<String, Object> update,
                                      @NonNull DatePropertyConverter datePropertyConverter) throws Exception {
    String property = (String) update.get("property");
    String mode = Objects.toString(update.get("mode"), "set");
    Object value = MODE_CLEAR.equals(mode) ? null : update.get("value");

    if (property == null || !BULK_EDIT_PROPERTIES.contains(property)) {
      throw new IllegalArgumentException("Property not allowed for bulk editing: " + property);
    }
    if (property.contains(".")) {
      return applyStructUpdate(item, property, mode, value);
    }
    CapPropertyDescriptor descriptor = item.getType().getDescriptor(property);
    if (descriptor == null) {
      return false; // property not available for this content type
    }

    switch (descriptor.getType()) {
      case STRING: {
        int maxLength = descriptor instanceof StringPropertyDescriptor
                ? ((StringPropertyDescriptor) descriptor).getLength() : 0;
        String newValue;
        if (MODE_APPEND.equals(mode)) {
          if (!APPENDABLE_PROPERTIES.contains(property)) {
            throw new IllegalArgumentException("Property does not support appending: " + property);
          }
          newValue = appendListValues(item.getString(property), value == null ? null : value.toString(), maxLength);
        } else {
          newValue = value == null ? "" : value.toString().trim();
          if (maxLength > 0 && newValue.length() > maxLength) {
            newValue = newValue.substring(0, maxLength);
          }
        }
        if (!newValue.equals(Objects.toString(item.getString(property), ""))) {
          item.set(property, newValue);
          return true;
        }
        return false;
      }
      case DATE: {
        Calendar calendar = toCalendar(value, datePropertyConverter);
        return updateValidity(item, property, calendar);
      }
      case INTEGER: {
        Integer newValue = toInteger(value);
        if (!Objects.equals(newValue, item.get(property))) {
          item.set(property, newValue);
          return true;
        }
        return false;
      }
      case LINK: {
        List<Content> existing = new ArrayList<>(item.getLinks(property));
        List<Content> newLinks = MODE_ADD.equals(mode) ? new ArrayList<>(existing) : new ArrayList<>();
        for (Content link : toContents(value, item)) {
          if (!newLinks.contains(link)) {
            newLinks.add(link);
          }
        }
        if (!newLinks.equals(existing)) {
          item.set(property, newLinks);
          return true;
        }
        return false;
      }
      default:
        return false;
    }
  }

  /**
   * Appends the entries of a comma separated list (e.g. new keywords) to an existing one and keeps all existing
   * entries. Entries are trimmed, blank ones dropped, and an entry that already exists (ignoring case) is not
   * added again. If the result would exceed <code>maxLength</code>, the new entries that don't fit are skipped
   * as a whole rather than cut off. If nothing is added, the existing value is returned unchanged, so the content
   * is not modified (no new version just for a normalized separator).
   */
  static String appendListValues(String existing, String additions, int maxLength) {
    List<String> result = new ArrayList<>();
    Set<String> seen = new HashSet<>();
    StringBuilder joined = new StringBuilder();
    for (String entry : splitList(existing)) {
      if (seen.add(entry.toLowerCase(Locale.ROOT))) {
        result.add(entry);
      }
    }
    joined.append(String.join(LIST_SEPARATOR, result));
    boolean added = false;
    for (String entry : splitList(additions)) {
      if (!seen.add(entry.toLowerCase(Locale.ROOT))) {
        continue;
      }
      int additionalLength = (joined.length() > 0 ? LIST_SEPARATOR.length() : 0) + entry.length();
      if (maxLength > 0 && joined.length() + additionalLength > maxLength) {
        continue;
      }
      if (joined.length() > 0) {
        joined.append(LIST_SEPARATOR);
      }
      joined.append(entry);
      added = true;
    }
    return added ? joined.toString() : Objects.toString(existing, "");
  }

  private static List<String> splitList(String value) {
    List<String> entries = new ArrayList<>();
    if (value == null) {
      return entries;
    }
    for (String entry : value.split(LIST_SEPARATOR)) {
      String trimmed = entry.trim();
      if (!trimmed.isEmpty()) {
        entries.add(trimmed);
      }
    }
    return entries;
  }

  /**
   * Updates a single entry of a struct property, e.g. "localSettings.channels".
   * String values are stored as string, collections as string list. Other entries of the struct are kept.
   *
   * @return <code>true</code> if the content has been modified
   */
  private static boolean applyStructUpdate(@NonNull Content item, @NonNull String property, @NonNull String mode, Object value) {
    String structProperty = property.substring(0, property.indexOf('.'));
    String key = property.substring(property.indexOf('.') + 1);

    CapPropertyDescriptor descriptor = item.getType().getDescriptor(structProperty);
    if (descriptor == null || descriptor.getType() != CapPropertyDescriptorType.STRUCT) {
      return false;
    }

    Struct struct = item.getStruct(structProperty);
    boolean exists = struct != null && struct.getType().getDescriptor(key) != null;
    Object oldValue = exists ? struct.get(key) : null;

    Object newValue;
    if (MODE_CLEAR.equals(mode)) {
      newValue = null;
    } else if (value instanceof Collection) {
      List<String> values = new ArrayList<>();
      if (MODE_ADD.equals(mode) && oldValue instanceof Collection) {
        for (Object old : (Collection<?>) oldValue) {
          values.add(String.valueOf(old));
        }
      }
      for (Object v : (Collection<?>) value) {
        String s = String.valueOf(v);
        if (!values.contains(s)) {
          values.add(s);
        }
      }
      newValue = values.isEmpty() ? null : values;
    } else {
      newValue = value == null || value.toString().isBlank() ? null : value.toString();
    }

    if (Objects.equals(oldValue, newValue)) {
      return false;
    }

    StructBuilder builder = struct != null
            ? struct.builder()
            : item.getRepository().getConnection().getStructService().emptyStruct().builder();
    if (exists) {
      builder.remove(key);
    }
    if (newValue instanceof List) {
      @SuppressWarnings("unchecked")
      List<String> list = (List<String>) newValue;
      builder.declareStrings(key, Integer.MAX_VALUE, list);
    } else if (newValue != null) {
      builder.declareString(key, Integer.MAX_VALUE, (String) newValue);
    }
    item.set(structProperty, builder.build());
    return true;
  }

  private static Calendar toCalendar(Object value, DatePropertyConverter datePropertyConverter) throws Exception {
    if (value instanceof Calendar) {
      return (Calendar) value;
    }
    if (value instanceof String && !((String) value).isBlank()) {
      return datePropertyConverter.convertTimeString((String) value);
    }
    return null;
  }

  private static Integer toInteger(Object value) {
    if (value instanceof Boolean) {
      return ((Boolean) value) ? 1 : 0;
    }
    if (value instanceof Number) {
      return ((Number) value).intValue();
    }
    if (value instanceof String && !((String) value).isBlank()) {
      return Integer.valueOf(((String) value).trim());
    }
    return null;
  }

  /**
   * Converts the link list value of an update. Nested content references may arrive as resolved
   * {@link Content} objects or as plain {"$Ref": "content/123"} maps.
   */
  private static List<Content> toContents(Object value, Content context) {
    List<Content> result = new ArrayList<>();
    if (!(value instanceof Collection)) {
      return result;
    }
    for (Object item : (Collection<?>) value) {
      Content content = null;
      if (item instanceof Content) {
        content = (Content) item;
      } else if (item instanceof Map) {
        String ref = Objects.toString(((Map<?, ?>) item).get("$Ref"), "");
        if (ref.startsWith("content/")) {
          String numericId = ref.substring("content/".length());
          content = context.getRepository().getContent(IdHelper.formatContentId(Integer.parseInt(numericId)));
        }
      }
      if (content != null && !result.contains(content)) {
        result.add(content);
      }
    }
    return result;
  }

  private void updateTags(List<Content> taxonomies, boolean reset, String taxonomyType, BulkOperationsResponse result, Content item) {
    if (taxonomies != null && !taxonomies.isEmpty()) {
      List<Content> subjectTaxonomies;
      if (reset) {
        subjectTaxonomies = new ArrayList<>();
      } else {
        subjectTaxonomies = new ArrayList<>(item.getLinks(taxonomyType));
      }
      for (Content tag : taxonomies) {
        if (!subjectTaxonomies.contains(tag)) {
          subjectTaxonomies.add(tag);
          result.getModifiedContents().add(item);
        }
      }
      item.set(taxonomyType, subjectTaxonomies);

    } else if (reset) {
      item.set(taxonomyType, new ArrayList<Content>());
    }
  }

  /**
   * Update the locale of the given content with the provided locale.
   *
   * @return <code>true</code> if the locale has been updated, <code>false</code> otherwise.
   */
  private boolean updateLocale(@NonNull Content item, Locale locale) {
    boolean updated = false;
    if (locale != null && !locale.toLanguageTag().equals(item.getString(LOCALE))) {
      item.set(LOCALE, locale.toLanguageTag());
      updated = true;
    }
    return updated;
  }

  /**
   * Update the validty of the given content with the provided validFrom and validTo dates.
   *
   * @return <code>true</code> if the validty has been updated, <code>false</code> otherwise.
   */
  private boolean updateValidity(@NonNull Content item, String property, Calendar cal) {
    boolean updated = false;
    String storageProperty = property;
    String metadataProperty = null;


    if (item.getType().isSubtypeOf("AMAsset")) {
      if ("validTo".equals(property)) {
        storageProperty = "expirationDate";
        metadataProperty = "expirationDate";
      } else if ("validFrom".equals(property)) {
        storageProperty = "validFrom";
        metadataProperty = "validFrom";
      }
    }

    if (metadataProperty != null) {
      Struct metadata = item.getStruct("metadata");
      StructBuilder builder = metadata == null
              ? item.getRepository().getConnection().getStructService().emptyStruct().builder()
              : metadata.builder();
      Calendar currentValue = metadata == null ? null : CapStructHelper.getDate(metadata, metadataProperty);

      if (cal == null) {
        if (currentValue != null) {
          builder.remove(metadataProperty);
          item.set("metadata", builder.build());
          updated = true;
        }
      } else if (!cal.equals(currentValue)) {
        builder.set(storageProperty, cal);
        item.set("metadata", builder.build());
        updated = true;
      }
      return updated;
    }

    if (cal == null) {
      if (item.get(property) != null) {
        item.set(property, null);
        updated = true;
      }
    } else {
      if (!cal.equals(item.getDate(property))) {
        item.set(property, cal);
        updated = true;
      }
    }
    return updated;
  }
}
