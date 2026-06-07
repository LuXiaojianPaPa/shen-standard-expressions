import { RewriteItem } from '../types';

export const BUILTIN_REWRITES: RewriteItem[] = [
  // ===== 政府治理 =====
  {
    id: 'r001',
    regularSentence: '政府应该建立健全各种规章制度，让各项工作都有章可循，避免出现管理混乱的情况。',
    targetWords: ['建章立制', '规范运行'],
    referenceAnswer: '政府应建章立制，确保各项工作规范运行，杜绝管理乱象。',
    category: 'governance',
  },
  {
    id: 'r002',
    regularSentence: '各个部门要加强沟通协作，形成工作合力，而不能各自为政、互相推诿。',
    targetWords: ['协同联动', '齐抓共管'],
    referenceAnswer: '各部门应协同联动、齐抓共管，杜绝各自为政、推诿扯皮。',
    category: 'governance',
  },
  {
    id: 'r003',
    regularSentence: '要明确各级各部门在环境保护方面的具体责任，让每个人都清楚自己应该做什么。',
    targetWords: ['压实责任', '权责明晰'],
    referenceAnswer: '要压实环境保护责任，做到权责明晰、层层落实。',
    category: 'governance',
  },
  {
    id: 'r004',
    regularSentence: '政府要把该公开的信息都向老百姓公开，让大家知道政府在做什么、做得怎么样。',
    targetWords: ['政务公开', '阳光政务'],
    referenceAnswer: '政府应全面推进政务公开，打造阳光政务，让群众知情、参与、监督。',
    category: 'governance',
  },

  // ===== 经济民生 =====
  {
    id: 'r005',
    regularSentence: '面对经济下行压力，政府要想办法帮助企业渡过难关，特别是那些经营困难的中小企业。',
    targetWords: ['纾困解难', '精准帮扶'],
    referenceAnswer: '应对经济下行，政府应精准帮扶、纾困解难，助力中小企业渡过难关。',
    category: 'economy',
  },
  {
    id: 'r006',
    regularSentence: '发展的目的是为了让老百姓过上好日子，要让全体人民都能享受到经济发展的成果。',
    targetWords: ['改善民生', '共同富裕'],
    referenceAnswer: '发展的落脚点是改善民生、增进福祉，扎实推动共同富裕。',
    category: 'economy',
  },
  {
    id: 'r007',
    regularSentence: '传统工厂应该采用新技术新工艺，提高产品质量和生产效率，不能再走过去粗放发展的老路。',
    targetWords: ['转型升级', '提质增效'],
    referenceAnswer: '传统工厂应加快转型升级，实现提质增效，摒弃粗放发展模式。',
    category: 'economy',
  },
  {
    id: 'r008',
    regularSentence: '要让农村和城市之间的差距越来越小，农村也要有好的学校医院和基础设施。',
    targetWords: ['城乡融合', '缩小差距'],
    referenceAnswer: '推进城乡融合发展，补齐农村公共服务和基础设施短板，缩小城乡差距。',
    category: 'economy',
  },

  // ===== 生态环保 =====
  {
    id: 'r009',
    regularSentence: '不能为了追求经济快速发展而破坏环境，要保护好我们的青山绿水，给子孙后代留下好的生态环境。',
    targetWords: ['绿色发展', '生态优先', '可持续发展'],
    referenceAnswer: '坚持生态优先、绿色发展，以可持续发展理念守护绿水青山，造福子孙后代。',
    category: 'environment',
  },
  {
    id: 'r010',
    regularSentence: '工厂要减少废气废水的排放，使用清洁能源，为应对气候变化做出贡献。',
    targetWords: ['节能减排', '减污降碳'],
    referenceAnswer: '工厂应推进节能减排、减污降碳，使用清洁能源助力气候治理。',
    category: 'environment',
  },
  {
    id: 'r011',
    regularSentence: '要对被污染和破坏的生态环境进行治理和修复，让大自然恢复到原来的样子。',
    targetWords: ['生态修复', '系统治理'],
    referenceAnswer: '推进生态修复工程，以系统治理恢复自然生态功能。',
    category: 'environment',
  },
  {
    id: 'r012',
    regularSentence: '农村要把垃圾处理好，污水不乱排，厕所也要改造，让乡村环境变得干净整洁漂亮。',
    targetWords: ['人居环境整治', '美丽乡村'],
    referenceAnswer: '深入开展人居环境整治，统筹垃圾治理、污水管控、厕所革命，建设美丽乡村。',
    category: 'environment',
  },

  // ===== 社会治理 =====
  {
    id: 'r013',
    regularSentence: '社区的事情要让居民自己参与讨论决定，让老百姓在社区治理中发挥主人翁作用。',
    targetWords: ['基层自治', '共建共治共享'],
    referenceAnswer: '健全基层自治制度，构建共建共治共享的社会治理格局。',
    category: 'society',
  },
  {
    id: 'r014',
    regularSentence: '用大数据、人工智能等新技术来管理城市交通、治安和环境，让城市变得更加聪明高效。',
    targetWords: ['智慧城市', '数字化治理'],
    referenceAnswer: '以智慧城市建设为抓手，推动城市数字化治理、精细化运营。',
    category: 'society',
  },
  {
    id: 'r015',
    regularSentence: '对于社会上的矛盾纠纷要做到早发现早处理，不要让小问题拖成大麻烦。',
    targetWords: ['源头预防', '矛盾化解'],
    referenceAnswer: '强化源头预防和前端化解，将矛盾纠纷化解在基层、消除在萌芽。',
    category: 'society',
  },
  {
    id: 'r016',
    regularSentence: '要保障老百姓的人身安全和财产安全，让大家有安全感，能够安居乐业。',
    targetWords: ['平安建设', '安全底线'],
    referenceAnswer: '纵深推进平安建设，牢牢守住安全底线，保障群众安居乐业。',
    category: 'society',
  },

  // ===== 文化教育 =====
  {
    id: 'r017',
    regularSentence: '要把我们祖先留下来的优秀传统文化保护好、传下去，同时也要结合时代发展进行创新。',
    targetWords: ['文化传承', '守正创新'],
    referenceAnswer: '加强文化传承，坚持守正创新，推动优秀传统文化创造性转化、创新性发展。',
    category: 'culture',
  },
  {
    id: 'r018',
    regularSentence: '要保证每个孩子不管在城市还是农村，家庭条件好还是差，都能接受有质量的教育。',
    targetWords: ['教育公平', '学有所教'],
    referenceAnswer: '促进教育公平，让每个孩子都能学有所教，实现教育机会均等化。',
    category: 'culture',
  },
  {
    id: 'r019',
    regularSentence: '要培养既有专业知识又有良好品德、身心健康的全面发展的社会主义建设者和接班人。',
    targetWords: ['立德树人', '五育并举'],
    referenceAnswer: '坚持立德树人根本任务，推进五育并举，培养全面发展的时代新人。',
    category: 'culture',
  },
  {
    id: 'r020',
    regularSentence: '我们必须依靠自己的科技创新能力，不要被别人在关键技术领域卡脖子。',
    targetWords: ['科技创新', '自立自强'],
    referenceAnswer: '坚持科技创新引领，实现高水平科技自立自强，突破关键核心技术瓶颈。',
    category: 'culture',
  },

  // ===== 法治建设 =====
  {
    id: 'r021',
    regularSentence: '国家的治理要按照法律来办事，不能凭个人喜好或者关系来决定事情怎么做。',
    targetWords: ['依法治国', '法治国家'],
    referenceAnswer: '坚持全面依法治国，建设社会主义法治国家，做到依法办事、秉公而行。',
    category: 'legal',
  },
  {
    id: 'r022',
    regularSentence: '要让老百姓相信法律、信仰法律，遇到事情首先想到的是用法律来解决问题而不是找人找关系。',
    targetWords: ['法治信仰', '尊法守法'],
    referenceAnswer: '培育全社会法治信仰，形成尊法守法、依法办事的良好社会风尚。',
    category: 'legal',
  },
  {
    id: 'r023',
    regularSentence: '对那些危害社会安全的违法犯罪分子要给予严厉的法律制裁，维护社会的安定秩序。',
    targetWords: ['依法严惩', '除恶务尽'],
    referenceAnswer: '依法严惩各类违法犯罪，做到除恶务尽，维护社会大局安定有序。',
    category: 'legal',
  },
  {
    id: 'r024',
    regularSentence: '这件事不是做一年两年就能看到效果的，需要长期坚持下去，不能半途而废。',
    targetWords: ['久久为功', '常抓不懈'],
    referenceAnswer: '此项工作不可能一蹴而就，必须久久为功、常抓不懈才能见到实效。',
    category: 'governance',
  },
];
