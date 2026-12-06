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

// 서명: 저장소의 고정 키(android-src/debug.keystore)를 빌드 설정에 직접 지정한다.
// (기본 위치 ~/.android/debug.keystore 는 CI 환경에 따라 무시될 수 있어서, 매번 같은 키로 서명되게 못 박는다)
const ks = 'file("${rootDir}/../android-src/debug.keystore")';
const rel = process.env.KEYSTORE_FILE && process.env.KEYSTORE_PASSWORD && process.env.KEY_ALIAS && process.env.KEY_PASSWORD;
if (!g.includes('hayun-signing')) {
  const block = `    // hayun-signing
    signingConfigs {
        debug {
            storeFile ${ks}
            storePassword "android"
            keyAlias "androiddebugkey"
            keyPassword "android"
        }${rel ? `
        release {
            storeFile file(System.getenv("KEYSTORE_FILE"))
            storePassword System.getenv("KEYSTORE_PASSWORD")
            keyAlias System.getenv("KEY_ALIAS")
            keyPassword System.getenv("KEY_PASSWORD")
        }` : ''}
    }
    buildTypes {
        debug {
            signingConfig signingConfigs.debug
        }`;
  const bi = g.indexOf('    buildTypes {');
  if (bi < 0) throw new Error('build.gradle 에서 buildTypes 를 못 찾았어요');
  g = g.slice(0, bi) + block + g.slice(bi + '    buildTypes {'.length);
  if (rel) g = g.replace(/(\n\s*release\s*\{)(?![\s\S]*storeFile)/, '$1\n            signingConfig signingConfigs.release');
  console.log('서명 설정 완료' + (rel ? ' (릴리즈 키 포함)' : ' (고정 디버그 키)'));
}
writeFileSync(gPath, g);
console.log('네이티브 설정 완료');
