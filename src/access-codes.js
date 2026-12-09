const ACCESS_CODE_HASHES = [
  '0c4cfdab2531bdc1f97f618e11d89b0513d7999a6ce44b57f4b9ba43e1ac22ad',
  'aa1803fdfe2c06821fffbe2f3f93c39f7df8c0c149cc77057102a553369cdc31',
  '86c20d1b3a78a5526dbd5516e8b5be1c2421ef78566fe9dfa28a1b34a8df13bc',
  '9d56efb5a6467302258e6c0e99185ef0ba5e1ba5cd5fa8e15b189f26669b1901',
  '1b9f63c3de54d0713e2b0d10ffb5e9af7359ee8b1f76c3bb2025f327d4d27486',
  'cbd88bee812275dbf821467dc2c8ec9b016de384d7d16c0bc2020bca88732e8e',
  '2e19099200384c930bcce65a302e7798a67df4e2a659533fb8611d381698e2dd',
  '3d5515db084c8bbd933d523e311fd22cdf8edc9d795b934ca64dc5772d1f98f8',
  '6d7827385e57e4b0cabbcc83fb22278710b6c1f1dd54382e231e2d1c92af542a',
  '984902b0fe1961e619c3d5c5f677bfce8f861ed90ff47e9d1e2cd61b5aae1106',
  '503975cc4fc47b5497ba91a8768a6c485043a5dd8d5a4f18b97be2f38cdac3bb',
  'a492091c8d72630439d3e160268d92b963cddf04a712ee844e051a50d8fe2317',
  '427205f7915a4846657343d2d25fa1e9783c2edcb92ee10a9a4d5c636cf7c678',
  'b8d08a2981ea81770a11ea142bf147417bbec24b4149dce82967004ba6f41224',
  '656db9a85a87b70df231baa19cfa045070856bf093d71a36619cd9795bfc6303',
  '80da72c5e16e7f13d6e80adc9760cf8640ad6f4be4d11b698189ad87b0d304f9',
  'f5bb6eccc4bfe77d3662141a6e631d08a6ee0536d6b1842634b683c64fb6e578',
  '1d22b43caecdf82d7c51bf8c1a4e42c9f0e5e564e5dcfc9749e820a51e7da35e',
  '17386df388e75c20dcb6d540913f327d40107bcaa0da7cdaaadbe48ad25ffe53',
  '0766b873609a7be23cea8f6d8986d7190696b9f48f8f3ae6cd11fa5ff918023b',
  '4e67898fa2b503f35e76f59c6f09cac633aa31d7cd61d337e8676c635255a37b',
  '6b10269e2923a1328cedc4960a9988e440140d00f2dccdeed79042c447df6729',
  '3edb00bead57e16680647b9c082fadf1448193096f46afa79699b8d6fb469eec',
  '0301a220859e34932155ab4339285e5631400fcb07da973da3d92ac299d3fd70',
  '1095fda55ee2d8bc5d71f8ada8ed2ec577a681635a44903520086bb846e21530',
  '1fa84436cf4d46fbaa1fc0cf663867c33670e3e1aecf4e483766cf4cf8747233',
  'b30465f8d0943ce18d4216c0f1db7f7118cadfa72e99dc1b55f79de5a3f322e0',
  'e16770858d3917874be6be1d4a7e54eac93823e4e318c4cd77fab3370af6a98f',
  'd7db1ae3d379bc27e6495b4e56945ce27b532de98ad68ea5ca6bdbe29623cfb8',
  '4534e6cc5c317ebaafaac81a46d3b8e5fa8a0906d9ba692e711a8ec9ca23e8d0',
  '3250bce19759ef7fc29bc2b2d3528f3e1e6bc9d5c4e1d6cffed43a3ff8a34c23',
  'f9737c4445796a4b96d92e9d0b049a2258b118d96ecb71b3d7cef4723f479b76',
  '7495ab26f9c6d9951fc50ab8ec4fe469d4323145372eefe0e175a1652d48363b',
  'e8d023b54eccf65c031a872f6c7e9421fbe61c73a4de56c0a00990efd3a5bd8d',
  'e2673bd3966369dd0a34fc7d4731abc20f68bc08f2979a445eff43cba5ea0e7e',
  '237999998e48798e8118596b6acaac355ae6b2f8b340ab2874db8280f78deba8',
  '8cb925b2bcb9f3d36ffb072843d57fedfa5fe97e0d558a4fcf29501e4eb8b711',
  '243c52e184eca5383d831ff3dd59d0c8e86ef22e30650f5dcccf3f4f8dc60782',
  '268f9a73ae86deeeea9a1320ee4b866392e864e986983888bb15f6b5eb580c2e',
  'c07aaa4056ce15576af159a92fd173d777d7aaab99dfb6f658bd1e8f9e73846f',
  '19de9bf327b33a69c48d829d9e8aa4947f3fa39b7cc77000a720302977471000',
  '85925c27bb2722e563a08fab0327edf8ddfd4573bad8f63a31f9d5dc7246c4f2',
  '2c3610ef188eef9b1adb23ae7bb312c89cd1990d584ccdc05590c1d747de007d',
  '7bb1fb593bc3c041e0e7dcad062d40a97d58096f0b0d79fbab5f55c28ec65f63',
  'b1dca33dca38556c4d0b9b03a1214c2256c68a00b0a594de63e0d94ececd431a',
  'c694d32748a9af3ea2ab2d2d1a95778596fc53b6bf3bc03b7e909e211ee20b61',
  '1e40d0eb2a11ad818eaf564160ec7231473d5bff9b289c4e2413dde0058cf625',
  'e5d8dab5fd57701574ef0ccf5e38bac64f9330e37dc3fea6d7d16b0354bb0a7f',
  'd6f2c489cff6c2053ad4feaaf8b20a062b851f19983b222eb23765c5f9b9d777',
  'd508bb66c4b1e3e95e68112f21401660087f081ca6bc57f2b4d36942949bf8d1',
];

export const ACCESS_CODE_COUNT = ACCESS_CODE_HASHES.length;
const STORAGE_KEY = 'pendulum-lab.access-codes.v1';

function emptyState() {
  return { unlocked: false, usedCodes: [] };
}

export function createLocalAccessManager({
  hashes = ACCESS_CODE_HASHES,
  storage = window.localStorage,
  now = () => new Date().toISOString(),
} = {}) {
  const readState = () => {
    let raw;
    try {
      raw = storage.getItem(STORAGE_KEY);
    } catch (error) {
      console.error('تعذر قراءة حالة رموز فتح المشاهد من هذا الجهاز.', error);
      throw new Error('تعذر الوصول إلى التخزين المحلي لهذا المتصفح.');
    }
    if (!raw) return emptyState();

    try {
      const state = JSON.parse(raw);
      if (typeof state.unlocked !== 'boolean' || !Array.isArray(state.usedCodes)) {
        throw new TypeError('Invalid local access state.');
      }
      const usedIds = new Set();
      const validEntries = state.usedCodes.every(({ id, usedAt }) => {
        const valid = Number.isInteger(id)
          && id >= 1
          && id <= hashes.length
          && typeof usedAt === 'string'
          && Number.isFinite(Date.parse(usedAt))
          && !usedIds.has(id);
        usedIds.add(id);
        return valid;
      });
      if (!validEntries) throw new TypeError('Invalid local access history.');
      return state;
    } catch (error) {
      console.error('حالة رموز فتح المشاهد المحفوظة غير صالحة.', error);
      return emptyState();
    }
  };

  const writeState = (state) => {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error('تعذر حفظ حالة رمز فتح المشاهد على هذا الجهاز.', error);
      throw new Error('تعذر حفظ حالة الفتح. تحقق من إعدادات التخزين في المتصفح.');
    }
  };

  const isUnlocked = () => readState().unlocked;

  const getUsage = () => {
    const state = readState();
    const used = new Map(state.usedCodes.map(({ id, usedAt }) => [id, usedAt]));
    return hashes.map((_, index) => {
      const id = index + 1;
      const usedAt = used.get(id) ?? null;
      return { id, usageCount: usedAt ? 1 : 0, usedAt };
    });
  };

  const redeem = async (input) => {
    const code = String(input ?? '').toUpperCase().replace(/[\s-]/g, '');
    if (!/^N4[A-F0-9]{32}$/.test(code)) return { status: 'invalid' };
    if (!globalThis.crypto?.subtle) {
      throw new Error('يتطلب التحقق اتصالًا آمنًا يدعم Web Crypto.');
    }

    const bytes = new TextEncoder().encode(code);
    const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    const hash = [...new Uint8Array(digest)]
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
    const codeIndex = hashes.indexOf(hash);
    if (codeIndex < 0) return { status: 'invalid' };

    const state = readState();
    if (state.unlocked) return { status: 'already-unlocked' };
    if (state.usedCodes.some(({ id }) => id === codeIndex + 1)) {
      return { status: 'already-used' };
    }

    state.unlocked = true;
    state.usedCodes.push({ id: codeIndex + 1, usedAt: now() });
    writeState(state);
    return { status: 'unlocked' };
  };

  return { isUnlocked, getUsage, redeem };
}
