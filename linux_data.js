// =========================================================================
// 搶救期末考｜Linux 實務練習 34 題期末考題庫與講義頁碼精確對照資料
// 教材來源：旗標科技《Linux 快速入門實戰手冊》(F2127_Ch04/05/07/09.pdf)
// 原則：
//   1. 指令嚴格比照講義原文（如 chown john.csie、deluser -G、authorized_keys2）
//   2. 凡講義中找不到對應指令，或未提供該章講義（CH10、CH12）者，
//      一律標記 fromLecture: false，介面以醒目紅字說明「AI 生成」。
// =========================================================================
(function (global) {
  'use strict';

  const CHAPTERS = [
    {
      id: 'ch04',
      code: 'CH04',
      title: '檔案系統與權限',
      shortTitle: 'CH04 權限',
      storageKey: 'linux_prog_ch04_v1',
      lectureFile: 'F2127_Ch04.pdf',
      hasLecturePdf: true,
      desc: '練習目錄空間查詢 du、數字法與文字法 chmod，以及目錄遞迴權限設定。'
    },
    {
      id: 'ch05',
      code: 'CH05',
      title: '磁碟與檔案系統管理',
      shortTitle: 'CH05 磁碟連結',
      storageKey: 'linux_prog_ch05_v1',
      lectureFile: 'F2127_Ch05.pdf',
      hasLecturePdf: true,
      desc: '練習磁碟剩餘空間查詢 df、硬連結 Hard Link、符號連結 Symbolic Link 與 inode 查詢。'
    },
    {
      id: 'ch07',
      code: 'CH07',
      title: '帳號與群組管理',
      shortTitle: 'CH07 帳號群組',
      storageKey: 'linux_prog_ch07_v1',
      lectureFile: 'F2127_Ch07.pdf',
      hasLecturePdf: true,
      desc: '練習帳號／密碼／群組系統檔案路徑、useradd、groupadd、chown、群組異動與切換帳號。'
    },
    {
      id: 'ch09',
      code: 'CH09',
      title: 'SSH 遠端連線實務',
      shortTitle: 'CH09 SSH 連線',
      storageKey: 'linux_prog_ch09_v1',
      lectureFile: 'F2127_Ch09.pdf',
      hasLecturePdf: true,
      desc: '利用本地 localhost 練習 ssh 連線、scp 上傳與下載、RSA 免密碼金鑰產生與公鑰部署。'
    },
    {
      id: 'ch10',
      code: 'CH10',
      title: '系統資訊與程序管理',
      shortTitle: 'CH10 程序管理',
      storageKey: 'linux_prog_ch10_v1',
      lectureFile: '未提供 CH10 講義 PDF',
      hasLecturePdf: false,
      desc: '線上使用者查詢、top 快捷鍵、ps 過濾程序、背景 sleep 與 kill 終止、last 登入紀錄。（注意：未提供 CH10 講義，指令均以紅字標示 AI 生成）'
    },
    {
      id: 'ch12',
      code: 'CH12',
      title: '排程工作',
      shortTitle: 'CH12 排程工作',
      storageKey: 'linux_prog_ch12_v1',
      lectureFile: '未提供 CH12 講義 PDF',
      hasLecturePdf: false,
      desc: '個人與系統 crontab 編輯、每日固定備份排程、每 10 分鐘執行排程與刪除個人排程。（注意：未提供 CH12 講義，指令均以紅字標示 AI 生成）'
    }
  ];

  // 34 題完整題庫（依題號 1~34 排序，完全對應老師公布的 80% 期末考題庫）
  const QUESTIONS = [
    // ==================== CH04. 檔案系統與權限 (Q1 ~ Q5) ====================
    {
      id: 1,
      ch: 'ch04',
      chLv: 1,
      question: '請查詢 /boot 該目錄所使用的硬碟空間。（以易讀單位顯示 G or M）',
      cmd: 'sudo du -sh /boot',
      altCmds: ['du -sh /boot'],
      pageRef: 'CH04 第 11 頁',
      lectureQuote: '講義 P.11 原文：「使用 du -sh 目錄名稱 指令可以查詢該目錄所使用的硬碟空間」，範例為 sudo du -sh /var。',
      fromLecture: true,
      aiNote: '',
      inputHint: '使用 du 搭配總計 (-s) 與易讀單位 (-h) 查詢 /boot',
      midHint: '指令開頭：sudo du -__ /boot',
      placeholder: '輸入指令，例如：sudo du -sh /boot',
      validators: [
        /^(sudo\s+)?du\s+(-sh|-hs|-s\s+-h|-h\s+-s)\s+\/boot\/?$/
      ]
    },
    {
      id: 2,
      ch: 'ch04',
      chLv: 2,
      question: '請建立一個檔名為 test01.txt，並使用數字法設定 test01.txt 權限為 -rw-rw----。',
      cmd: 'touch test01.txt\nchmod 660 test01.txt',
      altCmds: ['touch test01.txt && chmod 660 test01.txt'],
      pageRef: 'CH04 第 30–33 頁（touch 建立空檔見 CH07 第 29 頁）',
      lectureQuote: '講義 CH04 P.30–33：r=4、w=2、x=1，rw-=6、rw-=6、---=0，範例 chmod 777 nohup.out。另 touch 指令出現在 CH07 P.29（touch nologin）。',
      fromLecture: true,
      aiNote: '',
      inputHint: '兩步驟（可分兩行或用 && 連接）：先 touch 建立檔案，再用 chmod 數字法設為 660',
      midHint: 'r=4, w=2, x=1；rw- 為 6，--- 為 0',
      placeholder: '可分兩行輸入：\ntouch test01.txt\nchmod 660 test01.txt',
      multiline: true,
      validators: [
        /touch\s+test01\.txt[\s\S]*(sudo\s+)?chmod\s+660\s+test01\.txt/,
        /^(sudo\s+)?chmod\s+660\s+test01\.txt$/
      ],
      requireAllParts: [
        { regex: /touch\s+test01\.txt/, label: '建立檔案（touch test01.txt）' },
        { regex: /(sudo\s+)?chmod\s+0?660\s+test01\.txt/, label: '數字法權限設定（chmod 660 test01.txt）' }
      ]
    },
    {
      id: 3,
      ch: 'ch04',
      chLv: 3,
      question: '請建立一個檔名為 test02.txt，並設定擁有者可讀可寫可執行，群組與其他人僅可讀取（請用文字法設定）。',
      cmd: 'touch test02.txt\nchmod u=rwx,g=r,o=r test02.txt',
      altCmds: ['touch test02.txt\nchmod u=rwx,go=r test02.txt'],
      pageRef: 'CH04 第 36–41 頁（touch 見 CH07 第 29 頁）',
      lectureQuote: '講義 CH04 P.36–41：u=擁有者、g=群組、o=其他人；P.37–39 範例 chmod u+rwx,g-w,o-w 與 o=rx；P.41 範例 chmod a=rwx nohup.out。',
      fromLecture: true,
      aiNote: '',
      inputHint: '先 touch test02.txt，再用 chmod 文字法指定 u=rwx,g=r,o=r',
      midHint: 'u 代表擁有者、g 代表群組、o 代表其他人，使用 = 精確指定權限',
      placeholder: '可分兩行輸入：\ntouch test02.txt\nchmod u=rwx,g=r,o=r test02.txt',
      multiline: true,
      requireAllParts: [
        { regex: /touch\s+test02\.txt/, label: '建立檔案（touch test02.txt）' },
        { regex: /(sudo\s+)?chmod\s+(u[=+]rwx,(g=r,o=r|o=r,g=r|go=r|og=r)|(g=r,o=r|go=r|og=r),u[=+]rwx)\s+test02\.txt/, label: '文字法權限設定（chmod u=rwx,g=r,o=r test02.txt）' }
      ]
    },
    {
      id: 4,
      ch: 'ch04',
      chLv: 4,
      question: '請建立一個目錄 mydir，並將 mydir 目錄的權限改為 777（不含子目錄與內部檔案）。',
      cmd: 'mkdir mydir\nchmod 777 mydir',
      altCmds: ['mkdir mydir && chmod 777 mydir'],
      pageRef: 'CH04 第 42 頁（mkdir 見 CH05 第 4 頁、CH09 第 37 頁）',
      lectureQuote: '講義 CH04 P.42 原文範例：chmod 777 mydir（僅把 mydir 目錄的權限改為 "rwxrwxrwx"，不影響子目錄與檔案）。',
      fromLecture: true,
      aiNote: '',
      inputHint: '先 mkdir 建立目錄，再用 chmod 777 修改目錄本身權限（不加 -R）',
      midHint: '不含子目錄，因此不要加上遞迴參數',
      placeholder: '可分兩行輸入：\nmkdir mydir\nchmod 777 mydir',
      multiline: true,
      requireAllParts: [
        { regex: /(sudo\s+)?mkdir\s+(-p\s+)?mydir\/?/, label: '建立目錄（mkdir mydir）' },
        { regex: /(sudo\s+)?chmod\s+0?777\s+mydir\/?/, label: '單層權限設定（chmod 777 mydir，不可加 -R）' }
      ],
      forbidRegex: /chmod\s+-[rR]/,
      forbidMsg: '題目要求「不含子目錄與內部檔案」，請不要加上 -R 參數！'
    },
    {
      id: 5,
      ch: 'ch04',
      chLv: 5,
      question: '接續上題，將 mydir 目錄及其底下所有子目錄與檔案的權限，一次遞迴改為 777。',
      cmd: 'chmod -R 777 mydir',
      altCmds: ['sudo chmod -R 777 mydir'],
      pageRef: 'CH04 第 42 頁',
      lectureQuote: '講義 CH04 P.42 原文範例：chmod -R 777 mydir（把 mydir 目錄下所有子目錄及檔案的權限全改成 "rwxrwxrwx"）。',
      fromLecture: true,
      aiNote: '',
      inputHint: '加上大寫 -R 遞迴參數',
      midHint: '無提示（請注意遞迴參數的大小寫）',
      placeholder: '輸入指令...',
      validators: [
        /^(sudo\s+)?chmod\s+-R\s+0?777\s+mydir\/?$/
      ]
    },

    // ==================== CH05. 磁碟與檔案系統管理 (Q6 ~ Q8) ====================
    {
      id: 6,
      ch: 'ch05',
      chLv: 1,
      question: '查詢磁碟剩餘空間的指令。',
      cmd: 'df -Th',
      altCmds: ['df -h', 'df'],
      pageRef: 'CH05 第 17–19 頁',
      lectureQuote: '講義 CH05 P.17 介紹 df 指令、P.18 說明 -h（除以 1024 方便閱讀）與 -T（顯示檔案系統格式）、P.19 原文範例：df -Th。',
      fromLecture: true,
      aiNote: '',
      inputHint: '講義 P.19 範例使用 df -Th（亦接受 df -h 或 df）',
      midHint: '指令為 df（可搭配 -Th 或 -h）',
      placeholder: '輸入指令，例如：df -Th',
      validators: [
        /^(sudo\s+)?df(\s+(-Th|-hT|-h|-T|-T\s+-h|-h\s+-T))?$/
      ]
    },
    {
      id: 7,
      ch: 'ch05',
      chLv: 2,
      question: '接續第 2 題，建立硬連結 (Hard Link) link01.txt 連結 test01.txt，並查詢 inode 結果。',
      cmd: 'ln test01.txt link01.txt\nls -i test01.txt link01.txt',
      altCmds: ['ln test01.txt link01.txt\nls -i link01.txt', 'ln test01.txt link01.txt\nls -ilh'],
      pageRef: 'CH05 第 26、29、31 頁',
      lectureQuote: '講義 CH05 P.29 原文範例：ln /var/tmp/ForEveryOne LambertLink；P.31 查詢 inode 範例：ls -i LambertLink（兩者 inode 編號相同）；P.26 亦有 ls -ilh。',
      fromLecture: true,
      aiNote: '',
      inputHint: '兩步驟：先用 ln 建立硬連結（來源在前、新檔在後），再用 ls -i 查詢 inode',
      midHint: '硬連結不加 -s；查詢 inode 使用 ls -i',
      placeholder: '可分兩行輸入：\nln test01.txt link01.txt\nls -i test01.txt link01.txt',
      multiline: true,
      requireAllParts: [
        { regex: /(sudo\s+)?ln\s+test01\.txt\s+link01\.txt/, label: '建立硬連結（ln test01.txt link01.txt）' },
        { regex: /ls\s+-[a-zA-Z]*i[a-zA-Z]*/, label: '查詢 inode（ls -i ... 或 ls -ilh）' }
      ],
      forbidRegex: /\bln\s+-s\b/,
      forbidMsg: '硬連結 (Hard Link) 不可加 -s 參數！-s 是符號連結。'
    },
    {
      id: 8,
      ch: 'ch05',
      chLv: 3,
      question: '接續第 3 題，建立符號連結 (Symbolic Link) link02.txt 連結 test02.txt，並查詢 inode 結果。',
      cmd: 'ln -s test02.txt link02.txt\nls -i test02.txt link02.txt',
      altCmds: ['ln -s test02.txt link02.txt\nls -i link02.txt', 'ln -s test02.txt link02.txt\nls -ilh'],
      pageRef: 'CH05 第 33–34 頁',
      lectureQuote: '講義 CH05 P.33 原文範例：ln -s LambertFile SymLink；P.34 查詢 inode 範例：ls -i SymLink（符號連結與原檔 inode 不同）。',
      fromLecture: true,
      aiNote: '',
      inputHint: '兩步驟：用 ln -s 建立符號連結，再用 ls -i 查詢 inode',
      midHint: '無提示（請注意原檔與連結檔順序）',
      placeholder: '可分兩行輸入：\nln -s test02.txt link02.txt\nls -i test02.txt link02.txt',
      multiline: true,
      requireAllParts: [
        { regex: /(sudo\s+)?ln\s+-s\s+test02\.txt\s+link02\.txt/, label: '建立符號連結（ln -s test02.txt link02.txt）' },
        { regex: /ls\s+-[a-zA-Z]*i[a-zA-Z]*/, label: '查詢 inode（ls -i ... 或 ls -ilh）' }
      ]
    },

    // ==================== CH07. 帳號與群組管理 (Q9 ~ Q19) ====================
    {
      id: 9,
      ch: 'ch07',
      chLv: 1,
      question: '請問 Linux 儲存帳號的檔案為何？（請加上完整路徑）',
      cmd: '/etc/passwd',
      altCmds: [],
      pageRef: 'CH07 第 10–13 頁',
      lectureQuote: '講義 CH07 P.10–13：使用者帳號資訊儲存於 /etc/passwd（格式為 帳號:密碼欄位x:UID:GID:說明:家目錄:Shell）。',
      fromLecture: true,
      aiNote: '',
      inputHint: '請填寫絕對路徑，以 /etc/ 開頭',
      midHint: '/etc/______',
      placeholder: '輸入完整路徑，例如：/etc/...',
      validators: [/^\/etc\/passwd$/]
    },
    {
      id: 10,
      ch: 'ch07',
      chLv: 2,
      question: '請問 Linux 儲存密碼的檔案為何？（請加上完整路徑）',
      cmd: '/etc/shadow',
      altCmds: [],
      pageRef: 'CH07 第 12、16–19 頁',
      lectureQuote: '講義 CH07 P.12、16–19：真正的加密密碼與期限設定儲存在 /etc/shadow。',
      fromLecture: true,
      aiNote: '',
      inputHint: '請填寫絕對路徑，以 /etc/ 開頭',
      midHint: '/etc/______',
      placeholder: '輸入完整路徑...',
      validators: [/^\/etc\/shadow$/]
    },
    {
      id: 11,
      ch: 'ch07',
      chLv: 3,
      question: '請問 Linux 儲存群組的檔案為何？（請加上完整路徑）',
      cmd: '/etc/group',
      altCmds: [],
      pageRef: 'CH07 第 27、41–42 頁',
      lectureQuote: '講義 CH07 P.27、41–42：群組帳號資料儲存在 /etc/group。',
      fromLecture: true,
      aiNote: '',
      inputHint: '請填寫絕對路徑，以 /etc/ 開頭',
      midHint: '/etc/_____',
      placeholder: '輸入完整路徑...',
      validators: [/^\/etc\/group$/]
    },
    {
      id: 12,
      ch: 'ch07',
      chLv: 4,
      question: '請建立一個帳號 john，自動建立家目錄，Shell 為 bash shell，並設定密碼（自行決定密碼）。',
      cmd: 'sudo useradd -m john -s /bin/bash\nsudo passwd john',
      altCmds: ['sudo useradd -m -s /bin/bash john\nsudo passwd john'],
      pageRef: 'CH07 第 8 頁',
      lectureQuote: '講義 CH07 P.8 原文範例：sudo useradd -m benny -s /bin/bash，接著執行 sudo passwd benny 設定密碼。',
      fromLecture: true,
      aiNote: '',
      inputHint: '兩步驟：sudo useradd -m john -s /bin/bash 與 sudo passwd john',
      midHint: '-m 自動建家目錄、-s 指定 /bin/bash，再設定密碼',
      placeholder: '可分兩行輸入：\nsudo useradd -m john -s /bin/bash\nsudo passwd john',
      multiline: true,
      requireAllParts: [
        { regex: /(sudo\s+)?useradd\s+((-m\s+john\s+-s\s+\/bin\/bash)|(-m\s+-s\s+\/bin\/bash\s+john)|(-s\s+\/bin\/bash\s+-m\s+john)|(john\s+-m\s+-s\s+\/bin\/bash))/, label: '建立帳號（sudo useradd -m john -s /bin/bash）' },
        { regex: /(sudo\s+)?passwd\s+john/, label: '設定密碼（sudo passwd john）' }
      ]
    },
    {
      id: 13,
      ch: 'ch07',
      chLv: 5,
      question: '建立群組帳號 csie，gid 為 1200，並寫下設定檔的結果。',
      cmd: 'sudo groupadd -g 1200 csie\ncsie:x:1200:',
      altCmds: ['sudo groupadd -g 1200 csie\ncat /etc/group\ncsie:x:1200:'],
      pageRef: 'CH07 第 42–43 頁',
      lectureQuote: '講義 CH07 P.43 原文範例：sudo groupadd -g 1100 classroom，再 cat /etc/group 看到設定檔結果為 classroom:x:1100:。',
      fromLecture: true,
      aiNote: '',
      inputHint: '請寫出 groupadd -g 指令，並換行寫出 /etc/group 的該行結果 csie:x:1200:',
      midHint: '指令用 groupadd -g；/etc/group 格式為 群組名:x:GID:',
      placeholder: '可分兩行輸入：\nsudo groupadd -g 1200 csie\ncsie:x:1200:',
      multiline: true,
      requireAllParts: [
        { regex: /(sudo\s+)?groupadd\s+-g\s+1200\s+csie/, label: '建立群組指令（sudo groupadd -g 1200 csie）' },
        { regex: /csie:x:1200:/, label: '設定檔結果（csie:x:1200:）' }
      ]
    },
    {
      id: 14,
      ch: 'ch07',
      chLv: 6,
      question: '接續第 2 題，修改 test01.txt，擁有者與群組擁有者為 john 與 csie。',
      cmd: 'sudo chown john.csie test01.txt',
      altCmds: ['sudo chown john:csie test01.txt'],
      pageRef: 'CH04 第 43–44 頁',
      lectureQuote: '講義 CH04 P.44 原文範例：sudo chown mary.mary nohup.out（特別注意：講義是用點號「.」分隔擁有者與群組！實務上冒號「:」也通，但請牢記講義原寫法 john.csie）。',
      fromLecture: true,
      aiNote: '',
      inputHint: '講義 P.44 原寫法使用點號：sudo chown john.csie test01.txt',
      midHint: '指令為 chown，擁有者與群組之間講義用「.」連接',
      placeholder: '輸入指令...',
      validators: [
        /^(sudo\s+)?chown\s+john[.:]csie\s+test01\.txt$/
      ]
    },
    {
      id: 15,
      ch: 'ch07',
      chLv: 7,
      question: '將你正在使用的帳號加入 csie 群組。',
      cmd: 'sudo adduser <使用者> csie',
      altCmds: ['sudo usermod -aG csie <使用者>'],
      pageRef: 'CH07 第 43 頁（另見第 27 頁）',
      lectureQuote: '講義 CH07 P.43 原文提供兩種寫法：$ sudo adduser <使用者> <群組> 或 $ sudo usermod -aG <群組> <使用者>（P.27 另有 sudo usermod benny -G sudo）。',
      fromLecture: true,
      aiNote: '',
      inputHint: '可用 <使用者>、$USER 或你的帳號名，例如 sudo adduser <使用者> csie 或 sudo usermod -aG csie <使用者>',
      midHint: '講義 P.43：adduser <使用者> <群組> 或 usermod -aG <群組> <使用者>',
      placeholder: '例如：sudo adduser <使用者> csie',
      validators: [
        /^(sudo\s+)?adduser\s+\S+\s+csie$/,
        /^(sudo\s+)?usermod\s+(-aG|-a\s+-G|-G\s+-a)\s+csie\s+\S+$/,
        /^(sudo\s+)?usermod\s+\S+\s+(-aG|-G)\s+csie$/
      ]
    },
    {
      id: 16,
      ch: 'ch07',
      chLv: 8,
      question: '如何切換帳號至 john 並切換到 john 目錄。',
      cmd: 'sudo su - john',
      altCmds: ['su - john'],
      pageRef: 'CH07 第 28 頁',
      lectureQuote: '講義 CH07 P.28 原文：「若是想要同時更改工作目錄，執行 su - 指令」（範例：sudo su -）。加上目標帳號即為 sudo su - john。',
      fromLecture: true,
      aiNote: '',
      inputHint: '切換帳號並同時切換家目錄與環境變數，中間要加上減號「-」',
      midHint: '不要漏掉 su 與 john 中間的「-」',
      placeholder: '輸入指令...',
      validators: [
        /^(sudo\s+)?su\s+-\s+john$/
      ]
    },
    {
      id: 17,
      ch: 'ch07',
      chLv: 9,
      question: '如何鎖定（Lock）john 的密碼，使其無法登入。',
      cmd: 'sudo passwd -l john',
      altCmds: ['sudo usermod -L john'],
      pageRef: '講義未提供此指令（CH07 第 36 頁僅教手動改 /etc/passwd）',
      lectureQuote: '已逐頁核對 F2127_Ch07.pdf（全 44 頁）：P.36 僅介紹手動編輯 /etc/passwd 將第 2 欄的「x」改為「*」來停用帳號，全章並未出現 passwd -l 或 usermod -L 指令！',
      fromLecture: false,
      aiNote: '【AI 生成指令】講義 F2127_Ch07.pdf 中找不到鎖定密碼的指令（講義 P.36 僅教手動修改 /etc/passwd 將 x 改為 *）。上方 sudo passwd -l john（或 sudo usermod -L john）為 AI 依標準 Linux 實務生成，請務必向老師確認考試寫法！',
      inputHint: '【AI 生成】標準 Linux 鎖定密碼指令為 sudo passwd -l john（或 sudo usermod -L john）',
      midHint: '無提示（本題講義未收錄，為 AI 生成指令）',
      placeholder: '輸入指令...',
      validators: [
        /^(sudo\s+)?passwd\s+-l\s+john$/,
        /^(sudo\s+)?usermod\s+-L\s+john$/
      ]
    },
    {
      id: 18,
      ch: 'ch07',
      chLv: 10,
      question: '將你正在使用的帳號從 csie 群組移除。',
      cmd: 'sudo deluser -G <使用者> csie',
      altCmds: ['sudo deluser <使用者> csie', 'sudo gpasswd -d <使用者> csie'],
      pageRef: 'CH07 第 44 頁',
      lectureQuote: '講義 CH07 P.44 原文印刷為：$ sudo deluser -G <使用者> <群組>。（特別注意：考試請依老師講義原寫法 sudo deluser -G <使用者> csie；實務上 Ubuntu 系統則常用 sudo deluser <使用者> csie 或 sudo gpasswd -d <使用者> csie）。',
      fromLecture: true,
      aiNote: '',
      inputHint: '講義 P.44 原文寫法為 sudo deluser -G <使用者> csie（可用 <使用者>、$USER 或任意帳號名）',
      midHint: '無提示（特別留意講義 P.44 是否有 -G 參數！）',
      placeholder: '例如：sudo deluser -G <使用者> csie',
      validators: [
        /^(sudo\s+)?deluser\s+-G\s+\S+\s+csie$/,
        /^(sudo\s+)?deluser\s+\S+\s+csie$/,
        /^(sudo\s+)?gpasswd\s+-d\s+\S+\s+csie$/
      ]
    },
    {
      id: 19,
      ch: 'ch07',
      chLv: 11,
      question: '刪除 csie 群組。',
      cmd: 'sudo groupdel csie',
      altCmds: [],
      pageRef: 'CH07 第 44 頁',
      lectureQuote: '講義 CH07 P.44 原文：$ sudo groupdel <群組>。',
      fromLecture: true,
      aiNote: '',
      inputHint: '刪除群組的指令為 groupdel',
      midHint: '無提示',
      placeholder: '輸入指令...',
      validators: [
        /^(sudo\s+)?groupdel\s+csie$/
      ]
    },

    // ==================== CH09. SSH 遠端連線實務 (Q20 ~ Q24) ====================
    {
      id: 20,
      ch: 'ch09',
      chLv: 1,
      question: '（利用本地 localhost 連線）如何利用 ssh 連線到本地伺服器的 john 帳號。',
      cmd: 'ssh john@localhost',
      altCmds: ['ssh -l john localhost'],
      pageRef: 'CH09 第 19、34–35 頁',
      lectureQuote: '講義 CH09 P.19 原文範例：ssh tony@localhost；P.34 亦有 ssh -l benny 主機；P.35 範例 ssh benny@主機。',
      fromLecture: true,
      aiNote: '',
      inputHint: '格式為 ssh 帳號@localhost（或 ssh -l 帳號 localhost）',
      midHint: 'ssh ____@localhost',
      placeholder: '輸入指令，例如：ssh john@localhost',
      validators: [
        /^ssh\s+john@localhost$/,
        /^ssh\s+-l\s+john\s+localhost$/
      ]
    },
    {
      id: 21,
      ch: 'ch09',
      chLv: 2,
      question: '（利用本地 localhost 連線）如何利用 scp 上傳檔案 test01.txt 至 john 家目錄下。',
      cmd: 'scp test01.txt john@localhost:/home/john/',
      altCmds: ['scp test01.txt john@localhost:/home/john', 'scp test01.txt john@localhost:~/', 'scp test01.txt john@localhost:~'],
      pageRef: 'CH09 第 27–29 頁',
      lectureQuote: '講義 CH09 P.29 原文範例：scp myfile result.txt benny@free.flag.com.tw:/home/benny/。',
      fromLecture: true,
      aiNote: '',
      inputHint: '上傳時「本機檔案在前、遠端路徑在後」，講義使用 /home/john/',
      midHint: 'scp 來源檔 john@localhost:目標路徑',
      placeholder: '輸入指令...',
      validators: [
        /^scp\s+test01\.txt\s+john@localhost:(\/home\/john\/?|~\/?)$/
      ]
    },
    {
      id: 22,
      ch: 'ch09',
      chLv: 3,
      question: '（利用本地 localhost 連線）於 john 家目錄下，建立檔案 test03.txt 並利用 scp 下載至 ./。',
      cmd: 'touch test03.txt\nscp john@localhost:/home/john/test03.txt ./',
      altCmds: ['touch /home/john/test03.txt\nscp john@localhost:/home/john/test03.txt ./'],
      pageRef: 'CH09 第 24–26 頁',
      lectureQuote: '講義 CH09 P.24–26 原文範例：scp tony@free.flag.com.tw:/home/tony/檔名 /tmp（下載時遠端路徑在前、本機目的地 ./ 在後）。',
      fromLecture: true,
      aiNote: '',
      inputHint: '先在 john 家目錄建立 test03.txt（touch test03.txt），再執行 scp 從遠端下載至 ./',
      midHint: '下載順序與上傳相反：遠端檔案在前、./ 在後',
      placeholder: '可分兩行輸入：\ntouch test03.txt\nscp john@localhost:/home/john/test03.txt ./',
      multiline: true,
      requireAllParts: [
        { regex: /touch\s+(\/home\/john\/|~\/)?test03\.txt/, label: '建立檔案（touch test03.txt）' },
        { regex: /scp\s+john@localhost:(\/home\/john\/|~\/)test03\.txt\s+\.\/?/, label: 'scp 下載至 ./（scp john@localhost:/home/john/test03.txt ./）' }
      ]
    },
    {
      id: 23,
      ch: 'ch09',
      chLv: 4,
      question: '使用 ssh-keygen 產生一組 RSA 演算法的金鑰對，不設定 Passphrase（通行密碼）。',
      cmd: 'ssh-keygen -t rsa -N ""',
      altCmds: ["ssh-keygen -t rsa -N ''"],
      pageRef: 'CH09 第 37–38、42 頁',
      lectureQuote: '講義 CH09 P.42 原文範例：ssh-keygen -t rsa -N ""（-t rsa 指定 RSA 演算法，-N "" 表示通行密碼使用空字串；P.37–38 前置步驟為 mkdir .ssh && chmod 700 .ssh && cd .ssh）。',
      fromLecture: true,
      aiNote: '',
      inputHint: '使用 -t 指定 rsa、-N "" 指定空通行密碼',
      midHint: '無提示（請注意參數 -t 與大寫 -N ""）',
      placeholder: '輸入指令...',
      validators: [
        /^ssh-keygen\s+(-t\s+rsa\s+-N\s+(""|'')|-N\s+(""|'')\s+-t\s+rsa)$/
      ]
    },
    {
      id: 24,
      ch: 'ch09',
      chLv: 5,
      question: '接續上題，將 public key 上傳至 john 帳號，可不用密碼登入 john。',
      cmd: 'cp id_rsa.pub authorized_keys2\nscp authorized_keys2 john@localhost:/home/john/.ssh/',
      altCmds: [
        'cp ~/.ssh/id_rsa.pub ~/.ssh/authorized_keys2\nscp ~/.ssh/authorized_keys2 john@localhost:/home/john/.ssh/',
        'cp id_rsa.pub authorized_keys\nscp authorized_keys john@localhost:/home/john/.ssh/'
      ],
      pageRef: 'CH09 第 42–43 頁',
      lectureQuote: '講義 CH09 P.42–43 原文兩步驟：① cp id_rsa.pub authorized_keys2 ② scp authorized_keys2 sunny@server.flag.com.tw:/home/sunny/.ssh/（前提是遠端 john 家目錄已有 .ssh 資料夾）。注意：講義並未出現 ssh-copy-id！',
      fromLecture: true,
      aiNote: '',
      inputHint: '講義 P.42–43 分兩步：先 cp id_rsa.pub 為 authorized_keys2，再用 scp 上傳至 john@localhost:/home/john/.ssh/',
      midHint: '無提示（請嚴格照講義 P.42–43 的 cp ＋ scp 兩步驟）',
      placeholder: '可分兩行輸入：\ncp id_rsa.pub authorized_keys2\nscp authorized_keys2 john@localhost:/home/john/.ssh/',
      multiline: true,
      requireAllParts: [
        { regex: /cp\s+(\S*\/)?id_rsa\.pub\s+(\S*\/)?authorized_keys2?/, label: '複製公鑰（cp id_rsa.pub authorized_keys2）' },
        { regex: /scp\s+(\S*\/)?authorized_keys2?\s+john@localhost:(\/home\/john\/\.ssh\/?|~\/\.ssh\/?)/, label: '上傳公鑰（scp authorized_keys2 john@localhost:/home/john/.ssh/）' }
      ]
    },

    // ==================== CH10. 系統資訊與程序管理 (Q25 ~ Q29) ====================
    // 注意：使用者未提供 F2127_Ch10.pdf，以下 5 題均標記 fromLecture: false 並紅字警示！
    {
      id: 25,
      ch: 'ch10',
      chLv: 1,
      question: '執行什麼指令，可以知道系統有幾個使用者在線上。',
      cmd: 'who',
      altCmds: ['w', 'users', 'who -q'],
      pageRef: '未提供 CH10 講義 PDF（AI 生成）',
      lectureQuote: '因尚未上傳 CH10 講義 PDF，無法核對課本原文指令與頁碼。',
      fromLecture: false,
      aiNote: '【AI 生成指令】未提供 CH10 講義 PDF！who（或 w / users / who -q）係由 AI 依標準 Linux 指令生成，請務必自行核對老師 CH10 講義確認使用哪一個指令！',
      inputHint: '【AI 生成】常見查詢線上使用者指令為 who（亦接受 w、users、who -q）',
      midHint: 'who / w / users',
      placeholder: '輸入指令...',
      validators: [
        /^(who(\s+-q)?|w|users)$/
      ]
    },
    {
      id: 26,
      ch: 'ch10',
      chLv: 2,
      question: '執行 top 指令，要按下什麼快捷鍵可查詢特定使用者。',
      cmd: 'u',
      altCmds: ['U'],
      pageRef: '未提供 CH10 講義 PDF（AI 生成）',
      lectureQuote: '因尚未上傳 CH10 講義 PDF，無法核對課本原文與頁碼。',
      fromLecture: false,
      aiNote: '【AI 生成答案】未提供 CH10 講義 PDF！在 top 互動畫面中按下小寫 u 鍵（後輸入使用者名稱）可篩選特定使用者程序，此答案由 AI 生成，請核對 CH10 講義！',
      inputHint: '【AI 生成】在 top 畫面中按下代表 user 的單一英文字母鍵',
      midHint: '代表 user 的首字母',
      placeholder: '輸入單一快捷鍵...',
      validators: [
        /^[uU]$/
      ]
    },
    {
      id: 27,
      ch: 'ch10',
      chLv: 3,
      question: '使用 ps -aux 找出目前系統中所有由 john 執行的程序。',
      cmd: 'ps -aux | grep john',
      altCmds: ['ps aux | grep john'],
      pageRef: '未提供 CH10 講義 PDF（AI 生成；另 CH07 第 37 頁有 sudo ps -u）',
      lectureQuote: '因尚未上傳 CH10 講義 PDF，無法核對該章原文。題目指定使用 ps -aux，搭配管線 grep 過濾 john。',
      fromLecture: false,
      aiNote: '【AI 生成指令】未提供 CH10 講義 PDF！ps -aux | grep john 為 AI 依題幹要求生成，請務必自行核對老師 CH10 講義！',
      inputHint: '【AI 生成】使用 ps -aux 透過管線符號 | 交給 grep 搜尋 john',
      midHint: 'ps -aux | ____ john',
      placeholder: '輸入指令...',
      validators: [
        /^(sudo\s+)?ps\s+-?aux\s*\|\s*grep\s+(-i\s+)?["']?john["']?$/
      ]
    },
    {
      id: 28,
      ch: 'ch10',
      chLv: 4,
      question: '在背景執行一個 sleep 1000 程序，並取得其 PID，並下 kill 指令強行結束剛才建立的 sleep 程序。',
      cmd: 'sleep 1000 &\nkill -9 <PID>',
      altCmds: ['sleep 1000 &\nps\nkill -9 <PID>', 'sleep 1000 &\njobs -l\nkill -9 <PID>'],
      pageRef: '未提供 CH10 講義 PDF（AI 生成；kill -9 曾見於 CH07 第 37 頁）',
      lectureQuote: '未提供 CH10 講義 PDF（僅在 CH07 P.37 出現過 sudo kill -9 2609 強制砍除行程）。背景執行加上 & 會直接回傳 PID，再用 kill -9 <PID> 強行終止。',
      fromLecture: false,
      aiNote: '【AI 生成指令】未提供 CH10 講義 PDF！sleep 1000 & 與 kill -9 <PID> 為 AI 生成（僅 kill -9 曾出現於 CH07 P.37），請務必核對老師 CH10 講義！',
      inputHint: '【AI 生成】指令尾端加 & 放背景執行，並使用 kill -9 <PID>（<PID> 可填任意數字或 <PID>）強行結束',
      midHint: '無提示（尾端 & 放背景、強行結束用 SIGKILL 訊號 9）',
      placeholder: '可分兩行輸入：\nsleep 1000 &\nkill -9 <PID>',
      multiline: true,
      requireAllParts: [
        { regex: /sleep\s+1000\s*&/, label: '背景執行（sleep 1000 &）' },
        { regex: /(sudo\s+)?kill\s+(-9|-SIGKILL|-s\s+9|-s\s+SIGKILL)\s+(\S+)/, label: '強行結束（kill -9 <PID>）' }
      ]
    },
    {
      id: 29,
      ch: 'ch10',
      chLv: 5,
      question: '使用 last 指令查閱最近使用者登入紀錄。',
      cmd: 'last',
      altCmds: ['last -n 10', 'last | head'],
      pageRef: '未提供 CH10 講義 PDF（AI 生成）',
      lectureQuote: '因尚未上傳 CH10 講義 PDF，無法核對課本是否指定特定參數（例如 last 或 last -n 筆數）。',
      fromLecture: false,
      aiNote: '【AI 生成指令】未提供 CH10 講義 PDF！基本寫法為 last，此答案由 AI 生成，請核對 CH10 講義確認是否需加額外參數！',
      inputHint: '【AI 生成】直接輸入 last（或搭配 -n 參數）',
      midHint: '無提示',
      placeholder: '輸入指令...',
      validators: [
        /^(sudo\s+)?last(\s+.*)?$/
      ]
    },

    // ==================== CH12. 排程工作 (Q30 ~ Q34) ====================
    // 注意：使用者未提供 F2127_Ch12.pdf，以下 5 題均標記 fromLecture: false 並紅字警示！
    {
      id: 30,
      ch: 'ch12',
      chLv: 1,
      question: '如何開啟個人 crontab 編輯介面。',
      cmd: 'crontab -e',
      altCmds: [],
      pageRef: '未提供 CH12 講義 PDF（AI 生成）',
      lectureQuote: '因尚未上傳 CH12 講義 PDF，無法核對課本原文與頁碼。',
      fromLecture: false,
      aiNote: '【AI 生成指令】未提供 CH12 講義 PDF！crontab -e 為標準 Linux 編輯個人排程指令，係由 AI 生成，請核對 CH12 講義！',
      inputHint: '【AI 生成】crontab 加上 edit 參數 (-e)',
      midHint: 'crontab -_',
      placeholder: '輸入指令...',
      validators: [
        /^crontab\s+-e$/
      ]
    },
    {
      id: 31,
      ch: 'ch12',
      chLv: 2,
      question: '如何開啟系統 crontab 編輯介面。',
      cmd: 'sudo vi /etc/crontab',
      altCmds: ['sudo vim /etc/crontab', 'sudo nano /etc/crontab'],
      pageRef: '未提供 CH12 講義 PDF（AI 生成）',
      lectureQuote: '因尚未上傳 CH12 講義 PDF，無法確認講義使用 vi、vim 或 nano 編輯 /etc/crontab。',
      fromLecture: false,
      aiNote: '【AI 生成指令】未提供 CH12 講義 PDF！sudo vi /etc/crontab（或 vim / nano）為 AI 生成，請務必核對老師 CH12 講義指定的編輯器！',
      inputHint: '【AI 生成】使用文字編輯器（vi / vim / nano）以 sudo 編輯 /etc/crontab',
      midHint: 'sudo vi /etc/_______',
      placeholder: '例如：sudo vi /etc/crontab',
      validators: [
        /^(sudo\s+)?(vi|vim|nano|gedit)\s+\/etc\/crontab$/
      ]
    },
    {
      id: 32,
      ch: 'ch12',
      chLv: 3,
      question: '設定一個系統排程：每天凌晨 2 點 30 分自動備份 /etc/hosts 到 /tmp。',
      cmd: '30 2 * * * root cp /etc/hosts /tmp',
      altCmds: ['30 02 * * * root cp /etc/hosts /tmp/', '30 2 * * * root cp /etc/hosts /tmp/hosts'],
      pageRef: '未提供 CH12 講義 PDF（AI 生成）',
      lectureQuote: '因尚未上傳 CH12 講義 PDF，無法核對課本範例寫法。系統排程（/etc/crontab）比個人排程多一個「執行者帳號（root）」欄位。',
      fromLecture: false,
      aiNote: '【AI 生成指令】未提供 CH12 講義 PDF！30 2 * * * root cp /etc/hosts /tmp 為 AI 依 /etc/crontab 標準格式（分 時 日 月 週 帳號 指令）生成，請核對 CH12 講義！',
      inputHint: '【AI 生成】格式：分 時 日 月 週 執行者帳號 指令（30 2 * * * root cp /etc/hosts /tmp）',
      midHint: '系統排程在五個時間欄位後，必須多寫一個執行帳號（root）！',
      placeholder: '例如：30 2 * * * root cp /etc/hosts /tmp',
      validators: [
        /^30\s+0?2\s+\*\s+\*\s+\*\s+root\s+(\/bin\/)?cp\s+(\-[a-zA-Z]+\s+)?\/etc\/hosts\s+\/tmp(\/hosts|\/)?$/
      ]
    },
    {
      id: 33,
      ch: 'ch12',
      chLv: 4,
      question: '設定一個個人排程：每隔 10 分鐘執行一次 df -h 並將結果導向到家目錄 log.txt 檔。',
      cmd: '*/10 * * * * df -h >> ~/log.txt',
      altCmds: ['*/10 * * * * df -h > ~/log.txt'],
      pageRef: '未提供 CH12 講義 PDF（AI 生成）',
      lectureQuote: '因尚未上傳 CH12 講義 PDF，無法核對課本是用 >>（附加）或 >（覆寫），或是否使用 $HOME/log.txt。',
      fromLecture: false,
      aiNote: '【AI 生成指令】未提供 CH12 講義 PDF！*/10 * * * * df -h >> ~/log.txt 為 AI 生成（不需寫帳號欄位；>> 為附加、> 為覆寫），請核對 CH12 講義！',
      inputHint: '【AI 生成】個人排程不需帳號欄位：*/10 * * * * df -h >> ~/log.txt（亦接受 >）',
      midHint: '無提示（每 10 分鐘為 */10，家目錄為 ~ 或 $HOME）',
      placeholder: '例如：*/10 * * * * df -h >> ~/log.txt',
      validators: [
        /^\*\/10\s+\*\s+\*\s+\*\s+\*\s+(\/bin\/)?df\s+-h\s*(>>|>)\s*(~|\$HOME)\/log\.txt$/
      ]
    },
    {
      id: 34,
      ch: 'ch12',
      chLv: 5,
      question: '如何刪除你所有的個人排程工作。',
      cmd: 'crontab -r',
      altCmds: [],
      pageRef: '未提供 CH12 講義 PDF（AI 生成；CH07 第 38 頁曾出現 crontab -u <帳號> -r）',
      lectureQuote: '未提供 CH12 講義 PDF（CH07 P.38 刪除帳號流程曾出現 sudo crontab -u silent -r 刪除指定使用者的排程）。刪除自己所有個人排程為 crontab -r。',
      fromLecture: false,
      aiNote: '【AI 生成指令】未提供 CH12 講義 PDF！crontab -r 為 AI 依標準 Linux 實務生成（僅 crontab -u ... -r 曾出現在 CH07 P.38），請核對 CH12 講義！',
      inputHint: '【AI 生成】crontab 加上 remove 參數 (-r)',
      midHint: '無提示',
      placeholder: '輸入指令...',
      validators: [
        /^crontab\s+-r$/
      ]
    }
  ];

  // 指令字串正規化：清除首尾空白、壓縮多餘空格，保留換行
  function normalizeInput(raw) {
    return String(raw || '')
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map(line => line.trim().replace(/^\$\s*/, '').replace(/\s+/g, ' '))
      .filter(Boolean)
      .join('\n');
  }

  // 驗證使用者輸入的指令是否正確
  function checkAnswer(q, userRaw) {
    const cleaned = normalizeInput(userRaw);
    if (!cleaned) {
      return { ok: false, msg: '請先輸入指令再送出！' };
    }

    // 檢查禁止出現的錯誤參數（如 Q4 誤加 -R、Q7 誤加 -s）
    if (q.forbidRegex && q.forbidRegex.test(cleaned)) {
      return { ok: false, msg: q.forbidMsg || '參數不符合題目要求，請再仔細檢查！' };
    }

    // 多步驟題目：檢查每個必要步驟是否皆具備（允許換行、&& 或 ; 分隔）
    if (Array.isArray(q.requireAllParts) && q.requireAllParts.length > 0) {
      const missing = [];
      for (const part of q.requireAllParts) {
        if (!part.regex.test(cleaned)) {
          missing.push(part.label);
        }
      }
      if (missing.length === 0) {
        return { ok: true, msg: '指令完全正確！' };
      }
      return {
        ok: false,
        msg: `尚缺少或寫錯以下步驟：${missing.join('、')}`
      };
    }

    // 單步驟題目：任一正則通過即可
    if (Array.isArray(q.validators) && q.validators.length > 0) {
      const matched = q.validators.some(re => re.test(cleaned));
      if (matched) {
        return { ok: true, msg: '指令完全正確！' };
      }
    }

    return { ok: false, msg: '指令格式、參數或目標路徑不完全正確，請再檢查一次！' };
  }

  global.LinuxData = {
    CHAPTERS,
    QUESTIONS,
    getChapter(id) {
      return CHAPTERS.find(c => c.id === id) || CHAPTERS[0];
    },
    getQuestionsByChapter(chId) {
      return QUESTIONS.filter(q => q.ch === chId).sort((a, b) => a.chLv - b.chLv);
    },
    getQuestionById(id) {
      return QUESTIONS.find(q => q.id === id) || null;
    },
    checkAnswer
  };
})(window);
