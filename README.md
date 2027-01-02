# Anvil community setups

This public catalog holds reusable RuneLite window arrangements for Anvil. The initial eight layouts are examples from Anvil. Community contributions are welcome.

## Browse on the web

[Open the setup gallery](https://xylot.github.io/anvil-setups/). Filter by screen shape or slot count, then select a layout to see its launch scales and Play mode preferences. **Copy link** shares a preview of that setup.

Choose **Download** to get one JSON file. In Anvil, choose **Setups → Import setup**, open the file and choose **Save copy**. You can rename the setup and change the options before saving.

## Browse in Anvil

Open **Setups → Community**, search by title or author, or filter by slot count. Select a layout to preview it on your display. Choose **Download**, review the options and choose **Save copy**. The copy is yours to edit under **My setups**.

Anvil reads the catalog and its layouts in one request. It can also show a starter collection offline. A refresh never replaces your saved copies.

## Submit a setup

### From Anvil

1. Open **Setups → My setups**, choose your saved configuration and select **Submit**. Choose **Save current** first if needed.
2. Enter a unique public title, an author alias and a short description. Choose **Review submission** and check your layout and options.
3. If Anvil detects a signed-in GitHub CLI, check the displayed username and choose **Submit publicly** to send it directly. Otherwise, choose **Open GitHub** and submit the prefilled issue in your browser. For longer drafts, **Copy & open GitHub** copies the body for you to paste into the issue.

**Your submission is public as soon as you post it.** Your GitHub username is visible even if your catalog alias is different. Only enter information you want to share. The issue contains your public fields and one portable setup. Maintainers review [submitted setups](https://github.com/Xylot/anvil-setups/issues) before adding them to the library.

If your version of Anvil doesn't have **Submit**, you can still contribute an export by pull request.

### By pull request

1. Arrange the windows in Anvil. Choose **Setups → Save current**, then select the entry under **My setups** and choose **Export**. Use a setup export, which ends in `.json`.
2. Review the file before sharing. It should have format `Anvil.Setup` and version `1`. Keep account names, private notes, display identifiers, installation paths and credentials out of public submissions. Never upload your Anvil settings, RuneLite settings or workspace exports.
3. Edit [catalog.json](https://github.com/Xylot/anvil-setups/blob/main/catalog.json) in a fork. Add one object to the `Setups` array. Use a unique `Title` of up to 40 characters, a public `Author` alias of up to 32 characters and a one-line `Description` of up to 140 characters. Put the entire exported JSON object inside `Setup`. Use plain text and follow the existing entries.
4. Open a pull request. Describe the display shape, number of clients and launch scales you tested. Include only the proposed catalog change.

## Review

For submissions through GitHub issues, review the proposed JSON and add approved entries to the `Setups` array in `catalog.json`. Close the issue with a link to the change or leave feedback for the author.

Maintainers check the JSON, layout bounds, slot count, launch scales, privacy and description before merging. Use a positive whole number for capacity. For large layouts, mention the recommended screen space in the description. Keep the full catalog within 256 entries and 1 MiB. Test the setup on a second display size and with fewer clients when possible. Merged changes become available through **Refresh** after GitHub updates its cache.

To request a correction or removal, open an issue with the setup title and the change requested. Keep personal information out of issues.
