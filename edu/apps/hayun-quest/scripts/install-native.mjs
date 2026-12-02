// npx cap add android 뒤에 실행: 아이콘 복사, 권한 추가, 버전·서명 설정
import { cpSync, readFileSync, writeFileSync, existsSync } from 'node:fs';

// 앱 아이콘 (하윤 공주 도트)
if (existsSync('android-src/app/src/main/res')) cpSync('android-src/app/src/main/res', 'android/app/src/main/res', { recursive: true, force: true });

// 매니페스트: 알림 권한 + 음성 엔진·링크 열기 조회(안드로이드 11+)
const manPath = 'android/app/src/main/AndroidManifest.xml';
let man = readFileSync(manPath, 'utf8');
const perms = [
  '<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />',
  '<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />',
  '<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />'
].filter(p => !man.includes(p));
const queries = `<queries>
        <intent><action android:name="android.intent.action.TTS_SERVICE" /></intent>
        <intent><action android:name="android.intent.action.VIEW" /><data android:scheme="https" /></intent>
    </queries>`;
if (perms.length) man = man.replace(/(<manifest[^>]*>)/, `$1\n    ${perms.join('\n    ')}`);
if (!man.includes('TTS_SERVICE')) man = man.replace('<application', `${queries}\n\n    <application`);
writeFileSync(manPath, man);

// 버전 (CI에서 VERSION_CODE / VERSION_NAME 전달 → 덮어쓰기 업데이트 가능)
const gPath = 'android/app/build.gradle';
let g = readFileSync(gPath, 'utf8');
const vCode = parseInt(process.env.VERSION_CODE || '', 10), vName = process.env.VERSION_NAME;
if (Number.isInteger(vCode) && vCode > 0) {
  g = g.replace(/versionCode\s+\d+/, `versionCode ${vCode}`);
  if (vName) g = g.replace(/versionName\s+"[^"]*"/, `versionName "${vName}"`);
  console.log(`버전: versionCode=${vCode} versionName=${vName || '-'}`);
}

// 릴리즈 서명 (GitHub Secrets 등록 시)
if (process.env.KEYSTORE_FILE && process.env.KEYSTORE_PASSWORD && process.env.KEY_ALIAS && process.env.KEY_PASSWORD && !g.includes('signingConfigs')) {
  const sc = `    signingConfigs {
        release {
            storeFile file(System.getenv("KEYSTORE_FILE"))
            storePassword System.getenv("KEYSTORE_PASSWORD")
            keyAlias System.getenv("KEY_ALIAS")
            keyPassword System.getenv("KEY_PASSWORD")
        }
    }
    buildTypes {`;
  const bi = g.indexOf('    buildTypes {');
  if (bi >= 0) {
    const head = g.slice(0, bi), tail = g.slice(bi + '    buildTypes {'.length);
    g = head + sc + tail.replace(/(release\s*\{)/, '$1\n            signingConfig signingConfigs.release');
    console.log('릴리즈 서명 설정 완료');
  }
}
writeFileSync(gPath, g);
console.log('네이티브 설정 완료');
