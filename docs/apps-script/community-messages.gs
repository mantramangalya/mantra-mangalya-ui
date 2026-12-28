/**
 * Community messages for the website. Add this to Code.gs.
 *
 * In doGet(e), next to the other actions, add:
 *   if (action === 'messages') return json({ ok: true, messages: getCommunityMessages(spreadsheet) });
 * using the names that Code.gs already has for the action, the spreadsheet and the JSON answer.
 *
 * Only rows with Enabled = Y are sent, and only the columns listed below.
 */
function getCommunityMessages(spreadsheet) {
  var sheet = spreadsheet.getSheetByName('CommunityMessages');
  if (!sheet || sheet.getLastRow() < 2) return [];
  var rows = sheet.getDataRange().getDisplayValues();
  var headings = rows.shift().map(function (heading) {
    return heading.trim();
  });

  return rows
    .map(function (row) {
      var cell = function (heading) {
        var column = headings.indexOf(heading);
        return column < 0 ? '' : row[column].trim();
      };
      var both = function (heading) {
        return { kn: cell(heading + ' Kannada'), en: cell(heading + ' English') };
      };
      return {
        enabled: /^(y|yes|true)$/i.test(cell('Enabled')),
        data: {
          id: cell('Message Id'),
          section: cell('Section'),
          name: both('Name'),
          profession: both('Profession'),
          place: both('Place'),
          message: both('Message'),
          photo: cell('Photo'),
        },
      };
    })
    .filter(function (row) {
      return row.enabled && (row.data.message.kn || row.data.message.en);
    })
    .map(function (row) {
      return row.data;
    });
}
