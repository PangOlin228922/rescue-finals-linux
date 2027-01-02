// =========================================================================
// 搶救期末考｜Linux 實務練習 34 題指令「逐段語法拆解說明」
// 針對自由模式每一題的標準指令，拆解每個指令字、選項旗標（含為何加 -）、
// 符號（/、./、~、|、&、>>、@、: 等）與路徑的完整意義。
// =========================================================================
(function (global) {
  'use strict';

  const BREAKDOWNS = {
    1: [
      { token: 'sudo', desc: 'Superuser Do（以系統管理員 root 權限執行），避免因權限不足無法讀取 /boot 內的子目錄。' },
      { token: 'du', desc: 'Disk Usage 的縮寫，用來統計目錄或檔案實際佔用的硬碟空間。' },
      { token: '-sh', desc: '由 -s（summarize，只顯示總計不逐層列出每個檔案）與 -h（human-readable，自動換算成 K / M / G 易讀單位）合併而成。' },
      { token: '為何加 -', desc: '在 Linux 中，單一減號「-」用來告訴系統後面跟著的是「選項參數（flags）」而非檔名；多個單字母選項（如 -s 與 -h）可以合併寫成 -sh。' },
      { token: '/boot', desc: '要查詢的目標目錄路徑，專門存放 Linux 開機核心（kernel）與開機載入程式。' },
      { token: '/', desc: '最前面的斜線「/」代表「根目錄（root directory）」，也就是整個 Linux 檔案系統最頂層的起點（以 / 開頭的路徑稱為絕對路徑）。' }
    ],
    2: [
      { token: 'touch', desc: '原本用來更新檔案時間戳記；若指定檔案不存在，則會立刻建立一個全新的空白檔案。' },
      { token: 'test01.txt', desc: '要建立與修改權限的目標檔名（未加 / 代表放在目前所在目錄）。' },
      { token: 'chmod', desc: 'Change Mode 的縮寫，用來修改檔案或目錄的存取權限。' },
      { token: '660', desc: '數字法權限（r=4、w=2、x=1）：第 1 碼 6 (4+2=rw-) 給擁有者、第 2 碼 6 (4+2=rw-) 給群組、第 3 碼 0 (---) 給其他人，合起來即 -rw-rw----。' }
    ],
    3: [
      { token: 'touch', desc: '建立新的空白檔案 test02.txt。' },
      { token: 'chmod', desc: 'Change Mode，修改檔案存取權限。' },
      { token: 'u=rwx', desc: 'u（user）代表檔案擁有者；「=」表示直接覆寫成指定權限，rwx 即同時擁有讀(r)、寫(w)、執行(x)權限。' },
      { token: 'g=r', desc: 'g（group）代表同群組使用者，設定為僅可讀取（r）。' },
      { token: 'o=r', desc: 'o（others）代表其他使用者，設定為僅可讀取（r）。' },
      { token: ',', desc: '逗號用來分隔多組不同身分的權限設定，中間「不可留空白」。' },
      { token: 'test02.txt', desc: '要套用權限的目標檔案。' }
    ],
    4: [
      { token: 'mkdir', desc: 'Make Directory 的縮寫，用來建立新的資料夾（目錄）。' },
      { token: 'mydir', desc: '要建立與修改權限的目錄名稱。' },
      { token: 'chmod', desc: 'Change Mode，修改目錄權限。' },
      { token: '777', desc: '三位數皆為 7（4+2+1 = rwx），代表擁有者、群組、其他人全部具備讀、寫、進入執行權限。' },
      { token: '不加 -R', desc: '題目明確要求「不含子目錄與內部檔案」，因此只對 mydir 目錄本身修改，不可加上遞迴選項 -R。' }
    ],
    5: [
      { token: 'chmod', desc: 'Change Mode，修改目錄與檔案權限。' },
      { token: '-R', desc: 'Recursive（遞迴）的縮寫，會將權限設定套用到該目錄本身以及底下所有子目錄與檔案（注意是大寫 R）。' },
      { token: '為何加 -', desc: '單一減號「-」標示後面的 R 是指令選項旗標，不是目錄或檔名。' },
      { token: '777', desc: '數字法權限 rwxrwxrwx（7=4+2+1），所有人皆可讀、寫、執行。' },
      { token: 'mydir', desc: '要進行遞迴修改的目標目錄。' }
    ],
    6: [
      { token: 'df', desc: 'Disk Free 的縮寫，用來顯示各磁碟分割區的總容量、已使用與「剩餘空間」。' },
      { token: '-Th', desc: '由 -T（print file system Type，顯示 ext4 等檔案系統格式）與 -h（human-readable，自動以 K / M / G 顯示）合併而成。' },
      { token: '為何加 -', desc: '減號「-」代表後方為短選項參數，且單字母選項 -T（大寫）與 -h（小寫）可合併寫成 -Th。' }
    ],
    7: [
      { token: 'ln', desc: 'Link 的縮寫，預設（不加 -s）即建立「硬連結（Hard Link）」，兩個檔名會指向同一個 inode 與同一份實體資料。' },
      { token: 'test01.txt', desc: '第 1 個參數為「已存在的來源原檔」。' },
      { token: 'link01.txt', desc: '第 2 個參數為「要新建的硬連結檔名」。' },
      { token: 'ls', desc: 'List 的縮寫，用來列出檔案清單與屬性資訊。' },
      { token: '-i', desc: 'Inode 的縮寫，在檔名前方顯示檔案的 inode 索引編號（硬連結會與原檔顯示相同編號）。' },
      { token: '為何加 -', desc: '減號「-」代表後方的 i 是 ls 的選項參數，而不是名為 i 的檔案。' }
    ],
    8: [
      { token: 'ln', desc: 'Link 的縮寫，用來建立檔案連結。' },
      { token: '-s', desc: 'Symbolic（符號／軟連結）的縮寫，建立類似 Windows 捷徑的連結檔，擁有獨立的 inode 編號並記錄指向原檔的路徑。' },
      { token: '為何加 -', desc: '減號「-」表示 s 是選項旗標（若不加 -s 會變成硬連結）。' },
      { token: 'test02.txt', desc: '來源原檔（被指向的目標）。' },
      { token: 'link02.txt', desc: '要新建的符號連結名稱。' },
      { token: 'ls -i', desc: '列出檔案並加上 -i 顯示 inode 編號，可驗證符號連結與原檔的 inode 不同。' }
    ],
    9: [
      { token: '/', desc: '最前面的斜線代表「根目錄」，表示這是從系統最頂層算起的絕對路徑。' },
      { token: 'etc', desc: 'Etcetera，Linux 中專門存放「系統與服務設定檔」的核心目錄。' },
      { token: '/passwd', desc: '第二個「/」是目錄分隔符號；passwd 是儲存所有使用者帳號基本資料（帳號、UID、GID、家目錄、Shell）的文字檔。' }
    ],
    10: [
      { token: '/', desc: '根目錄（絕對路徑起點）。' },
      { token: 'etc', desc: '系統設定檔目錄。' },
      { token: '/shadow', desc: '「影子密碼檔」，專門存放經過雜湊加密的真正使用者密碼與密碼有效期限（僅 root 可讀取，保護安全性）。' }
    ],
    11: [
      { token: '/', desc: '根目錄（絕對路徑起點）。' },
      { token: 'etc', desc: '系統設定檔目錄。' },
      { token: '/group', desc: '儲存系統內所有群組名稱、GID 與群組成員清單的設定檔。' }
    ],
    12: [
      { token: 'sudo', desc: '新增帳號與設定他人密碼屬於系統管理動作，需以 root 權限執行。' },
      { token: 'useradd', desc: 'User Add，建立新使用者帳號的底層指令。' },
      { token: '-m', desc: 'Make home directory（自動建立使用者的家目錄 /home/john）；前面加「-」代表這是選項旗標。' },
      { token: 'john', desc: '要建立的新帳號名稱。' },
      { token: '-s', desc: 'Shell 的縮寫，用來指定該帳號登入時使用的預設命令列直譯器；前面加「-」代表選項參數。' },
      { token: '/bin/bash', desc: 'Bash Shell 執行檔的絕對路徑（/ 為根目錄、bin 放系統基礎執行檔、bash 為程式名）。' },
      { token: 'passwd', desc: 'Password 的縮寫，用來設定或更改指定帳號（john）的登入密碼。' }
    ],
    13: [
      { token: 'sudo', desc: '建立系統群組需管理員權限。' },
      { token: 'groupadd', desc: 'Group Add，建立新的使用者群組。' },
      { token: '-g 1200', desc: '-g 為 GID（Group ID）選項，指定新群組編號為 1200；前面加「-」代表 g 是選項而非群組名稱。' },
      { token: 'csie', desc: '要建立的群組名稱。' },
      { token: 'csie:x:1200:', desc: '/etc/group 中新增的設定行，以冒號「:」分成 4 欄：群組名(csie) : 群組密碼佔位(x) : GID(1200) : 附加成員清單(目前為空)。' }
    ],
    14: [
      { token: 'sudo', desc: '變更檔案擁有者通常需要 root 管理員權限。' },
      { token: 'chown', desc: 'Change Owner 的縮寫，用來修改檔案或目錄的「擁有者」與「所屬群組」。' },
      { token: 'john.csie', desc: '指定新擁有者為 john、新群組為 csie；中間的點號「.」是本教材講義的分隔寫法（現代 Linux 實務上也常用冒號 john:csie）。' },
      { token: 'test01.txt', desc: '要變更擁有權的目標檔案。' }
    ],
    15: [
      { token: 'sudo', desc: '修改群組成員需具備管理員權限。' },
      { token: 'adduser', desc: '在 Ubuntu / Debian 系統中，後方同時接「帳號」與「群組」時，功能是將現有帳號加入該群組。' },
      { token: '<使用者>', desc: '替換成你目前正在使用的登入帳號名稱（或直接以 $USER 變數帶入）。' },
      { token: 'csie', desc: '要加入的目標群組名稱（另一等效寫法 usermod -aG csie <使用者> 中，-a 代表 append 附加不覆蓋舊群組、-G 代表附加群組）。' }
    ],
    16: [
      { token: 'sudo', desc: '以管理員權限切換身份，不需額外輸入 john 的密碼。' },
      { token: 'su', desc: 'Switch User（或 Substitute User）的縮寫，用來切換目前終端機的使用者身分。' },
      { token: '-', desc: '單獨的減號「-」（等同 -l / --login），是關鍵參數！代表以「完整登入模式（login shell）」切換，會一併載入對方的環境變數並「自動切換到對方的家目錄」。' },
      { token: 'john', desc: '要切換過去的目標帳號名稱。' }
    ],
    17: [
      { token: 'sudo', desc: '鎖定其他使用者的帳號密碼需要管理員權限。' },
      { token: 'passwd', desc: '管理使用者密碼狀態與設定的指令。' },
      { token: '-l', desc: 'Lock（鎖定）的縮寫，會在 /etc/shadow 的密碼密文前加上「!」使其無法通過密碼驗證登入（前面加「-」表示選項旗標）。' },
      { token: 'john', desc: '要被鎖定密碼的目標帳號。' }
    ],
    18: [
      { token: 'sudo', desc: '將帳號移出群組需管理員權限。' },
      { token: 'deluser', desc: 'Delete User，移除帳號或將帳號從特定群組中移除的指令。' },
      { token: '-G', desc: '講義 CH07 P.44 原文印刷的群組移除選項旗標（前面加「-」代表選項參數；注意實務 Ubuntu 常用 deluser <使用者> <群組> 或 gpasswd -d）。' },
      { token: '<使用者>', desc: '目前登入的帳號名稱。' },
      { token: 'csie', desc: '要從中移除的目標群組名稱。' }
    ],
    19: [
      { token: 'sudo', desc: '刪除系統群組需要管理員權限。' },
      { token: 'groupdel', desc: 'Group Delete 的縮寫，用來從系統（/etc/group）中刪除指定群組。' },
      { token: 'csie', desc: '要刪除的群組名稱。' }
    ],
    20: [
      { token: 'ssh', desc: 'Secure Shell 的縮寫，透過加密通道遠端登入另一台（或本機）Linux 伺服器的指令。' },
      { token: 'john', desc: '要登入目標主機時使用的遠端帳號名稱。' },
      { token: '@', desc: '英文讀作「at」，用來連接「帳號」與「主機名稱／IP」，意思是在某台主機上的某個帳號。' },
      { token: 'localhost', desc: '代表「本機（127.0.0.1）」，用來在單機環境測試連線到本地 SSH 伺服器。' }
    ],
    21: [
      { token: 'scp', desc: 'Secure Copy 的縮寫，透過 SSH 加密協定在不同主機間安全複製檔案。' },
      { token: 'test01.txt', desc: '第 1 個位置是「來源檔案」（上傳時為本機檔案）。' },
      { token: 'john@localhost', desc: '目標遠端主機的登入身份（john 帳號 @ 本機伺服器）。' },
      { token: ':', desc: '冒號在 scp 中用來分隔「遠端主機名稱」與「該主機上的檔案路徑」，絕不可省略！' },
      { token: '/home/john/', desc: '遠端目標目錄的絕對路徑（開頭 / 為根目錄、home 放一般使用者家目錄、尾端 / 明確表示這是資料夾）。' }
    ],
    22: [
      { token: 'touch test03.txt', desc: '先在 john 家目錄建立測試用的空白檔案 test03.txt。' },
      { token: 'scp', desc: 'Secure Copy，透過 SSH 安全複製檔案（下載時順序與上傳相反：遠端在前、本機在後）。' },
      { token: 'john@localhost:', desc: '來源所在的遠端帳號與主機，冒號「:」後緊接遠端檔案路徑。' },
      { token: '/home/john/test03.txt', desc: '遠端主機上要下載的來源檔案完整絕對路徑（開頭 / 為根目錄）。' },
      { token: './', desc: '下載後的本機儲存位置；「.」代表目前所在目錄，加上「/」明確表示這是一個目錄。' }
    ],
    23: [
      { token: 'ssh-keygen', desc: 'SSH Key Generator，用來產生 SSH 登入驗證所需的公鑰（public key）與私鑰（private key）對。' },
      { token: '-t rsa', desc: '-t 為 type（類型）選項，指定加密演算法為 RSA；前面加「-」代表選項旗標。' },
      { token: '-N ""', desc: '-N 為 New passphrase（新通行密碼，注意大寫 N）；後方緊接一對空雙引號 "" 代表空字串，也就是不設定通行密碼（免輸入密碼即可使用私鑰）。' }
    ],
    24: [
      { token: 'cp', desc: 'Copy 的縮寫，在本機複製檔案。' },
      { token: 'id_rsa.pub', desc: '前一步產生的 RSA 公鑰檔案（.pub = public）。' },
      { token: 'authorized_keys2', desc: '複製後的新檔名（講義 CH09 P.42 原文檔名，SSH 伺服器用來比對允許免密碼登入的公鑰清單）。' },
      { token: 'scp', desc: '透過 SSH 將公鑰檔安全上傳至遠端主機。' },
      { token: 'john@localhost:', desc: '目標帳號與主機，以冒號分隔遠端路徑。' },
      { token: '/home/john/.ssh/', desc: 'john 家目錄下的隱藏設定資料夾（檔名開頭的點「.」代表這是 Linux 隱藏目錄，存放 SSH 金鑰與設定）。' }
    ],
    25: [
      { token: 'who', desc: '查詢目前有哪些使用者正登入在系統線上，並顯示登入終端機、登入時間與來源 IP（另可搭配 -q 顯示總人數，或用 w / users）。' }
    ],
    26: [
      { token: 'u', desc: 'User 的首字母快捷鍵。在執行 top 動態監控系統程序時，按下小寫 u 鍵再輸入使用者名稱，即可只篩選顯示該使用者的程序。' }
    ],
    27: [
      { token: 'ps', desc: 'Process Status 的縮寫，用來拍下並列出目前系統中正在執行的程序快照。' },
      { token: '-aux', desc: 'a = 所有終端機的程序、u = 顯示執行者帳號與 CPU/記憶體佔用、x = 包含無終端機的背景常駐程序；前面加「-」標示為選項參數（BSD 風格也可不加 - 寫成 ps aux）。' },
      { token: '|', desc: '管線符號（Pipe），功能是把左邊指令（ps -aux）的輸出結果，直接當成右邊指令（grep）的輸入資料。' },
      { token: 'grep', desc: 'Global Regular Expression Print，文字過濾搜尋工具，只保留符合關鍵字的資料行。' },
      { token: 'john', desc: '要過濾搜尋的關鍵字（找出包含 john 的程序列）。' }
    ],
    28: [
      { token: 'sleep', desc: '讓程序暫停休眠指定秒數，常用來測試背景工作與程序管理。' },
      { token: '1000', desc: '休眠時間參數，單位為秒（這裡休眠 1000 秒）。' },
      { token: '&', desc: '放在指令最尾端的背景執行符號，會把程序丟到背景跑並立即回傳 PID，不卡住目前終端機。' },
      { token: 'kill', desc: '對指定 PID 的程序發送系統訊號（Signal），用來結束或控制程序。' },
      { token: '-9', desc: '代表 9 號訊號 SIGKILL（強制立即終止，程序無法忽略）；前面加「-」代表指定訊號編號選項。' },
      { token: '<PID>', desc: 'Process ID，填入系統剛才回傳給 sleep 程序的唯一行程編號數字。' }
    ],
    29: [
      { token: 'last', desc: '讀取系統紀錄檔（/var/log/wtmp），由最新到最舊列出最近登入與登出過系統的使用者紀錄、終端機、來源 IP 與連線時長。' }
    ],
    30: [
      { token: 'crontab', desc: 'Cron Table 的縮寫，用來管理 Linux 週期性自動排程工作的指令。' },
      { token: '-e', desc: 'Edit（編輯）的縮寫，會開啟目前登入使用者「個人專屬」的排程設定檔進行編輯。' },
      { token: '為何加 -', desc: '減號「-」告訴 crontab 後面的 e 是操作模式選項（相對於 -l 列表、-r 刪除），不是檔名。' }
    ],
    31: [
      { token: 'sudo', desc: '系統全域排程檔 /etc/crontab 屬於 root 所有，必須用管理員權限才能修改存檔。' },
      { token: 'vi', desc: 'Linux 內建的文字編輯器（亦可用 vim 或 nano 開啟編輯）。' },
      { token: '/', desc: '最前面的斜線代表根目錄（絕對路徑）。' },
      { token: 'etc/crontab', desc: '系統層級的排程設定檔（與個人 crontab 不同，系統排程每一行都必須指定「執行者帳號」）。' }
    ],
    32: [
      { token: '30', desc: '第 1 欄（分，0–59）：代表第 30 分。' },
      { token: '2', desc: '第 2 欄（時，0–23）：代表凌晨 2 點（合起來為 02:30）。' },
      { token: '* * *', desc: '第 3～5 欄分別為「日、月、週」，星號「*」代表任意值（每一天、每個月、星期幾都執行，即「每天」）。' },
      { token: 'root', desc: '系統排程（/etc/crontab）專屬的第 6 欄：指定以 root 帳號身分執行後方指令。' },
      { token: 'cp', desc: 'Copy，複製檔案指令。' },
      { token: '/etc/hosts', desc: '要備份的來源檔案絕對路徑（本機主機名稱對應表；開頭 / 為根目錄）。' },
      { token: '/tmp', desc: '備份目標目錄的絕對路徑（/tmp 為系統暫存目錄）。' }
    ],
    33: [
      { token: '*/10', desc: '第 1 欄（分）：「*」代表每分鐘，斜線「/10」代表間隔步長，合起來就是「每隔 10 分鐘（0, 10, 20, 30, 40, 50 分）」執行一次。' },
      { token: '* * * *', desc: '第 2～5 欄（時、日、月、週）全為星號，代表每小時、每天、每月、每週都持續執行（個人排程不需寫執行帳號欄位）。' },
      { token: 'df -h', desc: '查詢磁碟剩餘空間，-h 為以易讀單位（K/M/G）顯示（減號 - 標示選項）。' },
      { token: '>>', desc: '輸出重導向「附加（Append）」符號：把 df -h 的結果追加寫入檔案尾端，保留舊紀錄不覆蓋（單個 > 則會清空舊檔重寫）。' },
      { token: '~/log.txt', desc: '波浪號「~」代表目前使用者的家目錄（如 /home/user），「/」為目錄分隔符，指向家目錄下的 log.txt 檔案。' }
    ],
    34: [
      { token: 'crontab', desc: '管理個人排程工作的指令。' },
      { token: '-r', desc: 'Remove（移除）的縮寫，會一次清空並刪除目前使用者的所有個人排程工作。' },
      { token: '為何加 -', desc: '減號「-」代表後方的 r 是操作選項旗標（小心鍵盤上 r 就在 e 旁邊，平時操作勿誤按！）。' }
    ]
  };

  global.LinuxBreakdown = BREAKDOWNS;
})(window);
