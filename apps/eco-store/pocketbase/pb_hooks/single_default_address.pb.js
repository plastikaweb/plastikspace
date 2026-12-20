/// <reference path="../pb_data/types.d.ts" />

// Ensure only one address per user can be marked as default.
//
// Every helper lives inside the handler: PocketBase 0.36.7 runs each handler in a context of its
// own, where a function declared at the top of this file is not defined (see
// validate_fiscal_profile.pb.js).

/**
 * Unmarks the user's other default addresses once one is saved as the default.
 *
 * @param {core.RecordEvent} e
 */
function keepSingleDefaultAddress(e) {
    // Collect sibling addresses still marked as default and flip them in a single
    // transaction so SQLite issues one commit/fsync for the whole batch instead
    // of one per row.
    function clearOtherDefaults(app, record) {
        const others = app.findAllRecords(
            "user_addresses",
            $dbx.exp("user = {:user} AND id != {:id}", {
                user: record.getString("user"),
                id: record.id
            })
        );

        const stale = [];
        for (let i = 0; i < others.length; i++) {
            if (others[i] && others[i].getBool("default")) {
                stale.push(others[i]);
            }
        }

        if (stale.length === 0) {
            return;
        }

        app.runInTransaction((txApp) => {
            for (const other of stale) {
                other.set("default", false);
                txApp.save(other);
            }
        });
    }

    if (e.record.getBool("default")) {
        try {
            clearOtherDefaults(e.app, e.record);
        } catch (err) {
            // The address is already saved, so the request cannot fail anymore.
            e.app
                .logger()
                .error("single_default_address failed", "address", e.record.id, "error", String(err));
        }
    }

    e.next();
}

onRecordAfterCreateSuccess(keepSingleDefaultAddress, "user_addresses");
onRecordAfterUpdateSuccess(keepSingleDefaultAddress, "user_addresses");
