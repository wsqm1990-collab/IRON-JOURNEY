// Runs in CI after the APK is built and before the Google Play bundle: the Play bundle leaves out the
// watch (Health Connect) for now. Google asks for a health apps form in Play Console before an app may
// read health data, so the store version gets the watch once that form is done; the APK has it already.
// It removes every health permission the plugin declares, and the plugin's two screens for Health Connect.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const mf = path.join(here, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
const libMf = path.join(here, 'node_modules', '@capgo', 'capacitor-health', 'android', 'src', 'main', 'AndroidManifest.xml');
const must = (ok, what) => { if (!ok) { console.error('play-manifest: could not ' + what); process.exit(1); } };

must(fs.existsSync(mf) && fs.existsSync(libMf), 'find the app and plugin manifests');
let m = fs.readFileSync(mf, 'utf8');
must(/xmlns:tools=/.test(m), 'find the tools namespace (configure-android.mjs adds it)');
const todas = [...new Set([...fs.readFileSync(libMf, 'utf8').matchAll(/android:name="(android\.permission\.health\.[A-Z0-9_]+)"/g)].map(x => x[1]))];
must(todas.length > 0, 'read the plugin permissions');
// the lines configure-android.mjs wrote for health permissions go, then every one is removed
m = m.replace(/[ \t]*<uses-permission android:name="android\.permission\.health\.[A-Z0-9_]+"[^>]*\/>\n?/g, '');
const fora = todas.map(p => `    <uses-permission android:name="${p}" tools:node="remove" />`).join('\n');
must(m.includes('<application'), 'find <application>');
m = m.replace('<application', `${fora}\n\n    <application`);
must(m.includes('</application>'), 'find </application>');
m = m.replace('</application>', `    <activity android:name="app.capgo.plugin.health.PermissionsRationaleActivity" tools:node="remove" />
        <activity-alias android:name="app.capgo.plugin.health.ViewPermissionUsageActivity" tools:node="remove" />
    </application>`);
fs.writeFileSync(mf, m);
console.log('AndroidManifest.xml for Google Play (no health data):\n' + m);
