import { Converter } from 'opencc-js';
import type { Language } from '../i18n/I18nContext';

const cnToTwConv = Converter({ from: 'cn', to: 'twp' });
const twToCnConv = Converter({ from: 'tw', to: 'cn' });

/**
 * ============================================================================
 * 管理员后台 & 客户端共享 · 120+ 临床症状与医嘱三语标签字典
 * ============================================================================
 * - 无论管理员在简 / 繁 / EN 任一界面点选保存，客户端均按当前所选语言自动渲染对应译文。
 * - 可随时在此扩充新词条，前后台自动生效。
 */

export interface TrilingualTag {
  id: string;
  zhCN: string;
  zhTW: string;
  en: string;
}

export interface TagSubGroup {
  id: string;
  label: { zhCN: string; zhTW: string; en: string };
  tags: TrilingualTag[];
}

export interface ClientTagCategory {
  id: 'back' | 'head_neck' | 'lumbar_pelvis' | 'limbs_nerves' | 'posture_scoliosis' | 'breath_sleep';
  label: { zhCN: string; zhTW: string; en: string };
  subGroups: TagSubGroup[];
}

const t = (id: string, zhCN: string, zhTW: string, en: string): TrilingualTag => ({
  id,
  zhCN,
  zhTW,
  en,
});

export const CLIENT_NOTE_TAG_CATEGORIES: ClientTagCategory[] = [
  /* ==========================================================================
   * 分类 1：背部与脊柱痛（默认展开）
   * ======================================================================== */
  {
    id: 'back',
    label: { zhCN: '背部与脊柱痛', zhTW: '背部與脊柱痛', en: 'Back & Spine Pain' },
    subGroups: [
      {
        id: 'back-upper',
        label: { zhCN: '上背与胸椎上段', zhTW: '上背與胸椎上段', en: 'Upper Back & Upper Thoracic' },
        tags: [
          t('b1', '上胸椎段酸痛', '上胸椎段痠痛', 'Upper Thoracic Soreness'),
          t('b2', '大椎包处僵痛', '大椎包處僵痛', 'C7/T1 Dowager Hump Stiffness'),
          t('b3', '肩胛骨内侧痛（膏肓痛）', '肩胛骨內側痛（膏肓痛）', 'Medial Scapular Pain'),
          t('b4', '双侧肩胛骨缝酸胀', '雙側肩胛骨縫痠脹', 'Bilateral Interscapular Ache'),
          t('b5', '单侧肩胛内侧刺痛', '單側肩胛內側刺痛', 'Unilateral Inner Scapula Sharp Pain'),
          t('b6', '上背部沉重紧绷', '上背部沉重緊繃', 'Upper Back Heaviness & Tightness'),
        ],
      },
      {
        id: 'back-mid',
        label: { zhCN: '中背与胸肋部', zhTW: '中背與胸肋部', en: 'Mid-Back & Ribcage' },
        tags: [
          t('b7', '中背部酸痛', '中背部痠痛', 'Mid-Back Soreness'),
          t('b8', '中胸椎段僵硬疼痛', '中胸椎段僵硬疼痛', 'Mid-Thoracic Stiffness & Pain'),
          t('b9', '脊柱正中按压痛', '脊柱正中按壓痛', 'Midline Spinal Tenderness'),
          t('b10', '肋间神经痛/岔气感', '肋間神經痛/岔氣感', 'Intercostal Neuralgia / Side Stitch'),
          t('b11', '前胸/胸骨处隐痛', '前胸/胸骨處隱痛', 'Anterior Chest / Sternum Ache'),
          t('b12', '深呼吸时背痛/胸痛', '深呼吸時背痛/胸痛', 'Back/Chest Pain on Deep Breath'),
          t('b13', '转身/扩胸时背部卡痛', '轉身/擴胸時背部卡痛', 'Back Catching on Twist/Chest Open'),
        ],
      },
      {
        id: 'back-lower',
        label: { zhCN: '下背与胸腰段', zhTW: '下背與胸腰段', en: 'Lower Back & Thoracolumbar' },
        tags: [
          t('b14', '下背部酸痛', '下背部痠痛', 'Lower Back Soreness'),
          t('b15', '胸腰结合段（T12/L1）酸痛', '胸腰結合段（T12/L1）痠痛', 'Thoracolumbar Junction (T12/L1) Ache'),
          t('b16', '久站下背酸胀', '久站下背痠脹', 'Lower Back Ache After Standing'),
          t('b17', '平躺时背部悬空酸痛', '平躺時背部懸空痠痛', 'Back Arch Gap Pain Lying Flat'),
          t('b18', '脊柱整体僵硬', '脊柱整體僵硬', 'Overall Spinal Stiffness'),
        ],
      },
    ],
  },

  /* ==========================================================================
   * 分类 2：头颈肩颌不适
   * ======================================================================== */
  {
    id: 'head_neck',
    label: { zhCN: '头颈肩颌不适', zhTW: '頭頸肩頜不適', en: 'Head, Neck, Shoulder & Jaw' },
    subGroups: [
      {
        id: 'hn-head',
        label: { zhCN: '头部与颌面五官', zhTW: '頭部與頜面五官', en: 'Head & TMJ' },
        tags: [
          t('h1', '偏头痛', '偏頭痛', 'Migraine'),
          t('h2', '紧张性头痛', '緊張性頭痛', 'Tension Headache'),
          t('h3', '后脑勺/枕下肌群胀痛', '後腦勺/枕下肌群脹痛', 'Suboccipital / Back-of-Head Ache'),
          t('h4', '头晕/头昏沉感', '頭暈/頭昏沉感', 'Dizziness / Heavy-Headedness'),
          t('h5', '耳鸣/耳闷感', '耳鳴/耳悶感', 'Tinnitus / Ear Fullness'),
          t('h6', '视物易疲劳/眼眶胀', '視物易疲勞/眼眶脹', 'Eye Strain / Orbital Pressure'),
          t('h7', '颞下颌关节弹响/疼痛（TMJ）', '顳下頜關節彈響/疼痛（TMJ）', 'TMJ Clicking / Jaw Pain'),
          t('h8', '咬合不齐/大小脸', '咬合不齊/大小臉', 'Bite Asymmetry / Facial Asymmetry'),
        ],
      },
      {
        id: 'hn-neck',
        label: { zhCN: '颈椎段', zhTW: '頸椎段', en: 'Cervical Spine' },
        tags: [
          t('h9', '慢性颈痛', '慢性頸痛', 'Chronic Neck Pain'),
          t('h10', '急性落枕', '急性落枕', 'Acute Stiff Neck'),
          t('h11', '低头颈痛加重', '低頭頸痛加重', 'Neck Pain Worse Looking Down'),
          t('h12', '仰头/转头受限卡痛', '仰頭/轉頭受限卡痛', 'Restricted / Pinching Neck Rotation'),
          t('h13', '颈椎曲度变直/反弓', '頸椎曲度變直/反弓', 'Loss of Cervical Curve / Reversal'),
          t('h14', '颈椎间盘突出', '頸椎間盤突出', 'Cervical Disc Herniation'),
          t('h15', '颈源性头晕', '頸源性頭暈', 'Cervicogenic Dizziness'),
        ],
      },
      {
        id: 'hn-shoulder',
        label: { zhCN: '肩部', zhTW: '肩部', en: 'Shoulder' },
        tags: [
          t('h16', '双肩僵硬沉重', '雙肩僵硬沉重', 'Stiff & Heavy Shoulders'),
          t('h17', '斜方肌酸胀紧张', '斜方肌痠脹緊張', 'Tight / Sore Upper Trapezius'),
          t('h18', '肩关节举臂受限', '肩關節舉臂受限', 'Limited Shoulder Elevation'),
          t('h19', '冻结肩/肩周炎', '五十肩/肩周炎', 'Frozen Shoulder'),
          t('h20', '肩峰撞击/抬手痛', '肩峰撞擊/抬手痛', 'Shoulder Impingement Pain'),
          t('h21', '肩关节弹响', '肩關節彈響', 'Shoulder Clicking / Popping'),
          t('h22', '锁骨周边压痛', '鎖骨周邊壓痛', 'Clavicle Area Tenderness'),
        ],
      },
    ],
  },

  /* ==========================================================================
   * 分类 3：腰臀骨盆痛
   * ======================================================================== */
  {
    id: 'lumbar_pelvis',
    label: { zhCN: '腰臀骨盆痛', zhTW: '腰臀骨盆痛', en: 'Low Back, Glute & Pelvis' },
    subGroups: [
      {
        id: 'lp-lumbar',
        label: { zhCN: '腰椎与椎间盘', zhTW: '腰椎與椎間盤', en: 'Lumbar Spine & Discs' },
        tags: [
          t('l1', '慢性腰痛', '慢性腰痛', 'Chronic Low Back Pain'),
          t('l2', '急性闪腰/腰扭伤', '急性閃腰/腰扭傷', 'Acute Lumbar Sprain / Strain'),
          t('l3', '久坐腰痛加重', '久坐腰痛加重', 'Low Back Pain Worse Sitting'),
          t('l4', '久站/走路腰痛', '久站/走路腰痛', 'Low Back Pain Standing / Walking'),
          t('l5', '弯腰困难/直不起腰', '彎腰困難/直不起腰', 'Difficulty Bending / Straightening'),
          t('l6', '晨起腰部僵硬疼痛', '晨起腰部僵硬疼痛', 'Morning Lumbar Stiffness & Pain'),
          t('l7', '腰椎间盘突出', '腰椎間盤突出', 'Lumbar Disc Herniation'),
          t('l8', 'L3/L4突出', 'L3/L4突出', 'L3/L4 Disc Herniation'),
          t('l9', 'L4/L5突出', 'L4/L5突出', 'L4/L5 Disc Herniation'),
          t('l10', 'L5/S1突出', 'L5/S1突出', 'L5/S1 Disc Herniation'),
          t('l11', '腰椎凹陷（向前错位明显）', '腰椎凹陷（向前錯位明顯）', 'Anterior Lumbar Shift / Step-off'),
          t('l12', '腰椎滑脱', '腰椎滑脫', 'Lumbar Spondylolisthesis'),
          t('l13', '腰椎管狭窄', '腰椎管狹窄', 'Lumbar Spinal Stenosis'),
          t('l14', '腰肌慢性劳损', '腰肌慢性勞損', 'Chronic Lumbar Muscle Strain'),
        ],
      },
      {
        id: 'lp-pelvis',
        label: { zhCN: '骶髂、臀部与骨盆', zhTW: '骶髂、臀部與骨盆', en: 'SI Joint, Glute & Pelvis' },
        tags: [
          t('l15', '骶髂关节痛（单侧/双侧）', '薦髂關節痛（單側/雙側）', 'SI Joint Pain (Uni/Bilateral)'),
          t('l16', '尾骨痛（坐硬凳痛）', '尾骨痛（坐硬凳痛）', 'Tailbone / Coccyx Pain'),
          t('l17', '臀部深层酸痛', '臀部深層痠痛', 'Deep Gluteal Ache'),
          t('l18', '梨状肌综合征', '梨狀肌症候群', 'Piriformis Syndrome'),
          t('l19', '腹股沟酸痛/卡压感', '腹股溝痠痛/卡壓感', 'Groin Ache / Hip Pinching'),
          t('l20', '髋关节弹响/活动受限', '髖關節彈響/活動受限', 'Snapping / Restricted Hip'),
          t('l21', '耻骨联合痛', '恥骨聯合痛', 'Pubic Symphysis Pain'),
          t('l22', '产后腰痛/骨盆痛', '產後腰痛/骨盆痛', 'Postpartum Low Back / Pelvic Pain'),
        ],
      },
    ],
  },

  /* ==========================================================================
   * 分类 4：四肢关节与神经麻木
   * ======================================================================== */
  {
    id: 'limbs_nerves',
    label: { zhCN: '四肢关节与神经麻木', zhTW: '四肢關節與神經發麻', en: 'Limbs, Joints & Numbness' },
    subGroups: [
      {
        id: 'ln-nerves',
        label: { zhCN: '神经放射与麻木无力', zhTW: '神經放射與發麻無力', en: 'Radiculopathy & Numbness' },
        tags: [
          t('n1', '坐骨神经痛', '坐骨神經痛', 'Sciatica'),
          t('n2', '左侧臀腿放射痛', '左側臀腿放射痛', 'Left Glute-to-Leg Radiating Pain'),
          t('n3', '右侧臀腿放射痛', '右側臀腿放射痛', 'Right Glute-to-Leg Radiating Pain'),
          t('n4', '大腿后侧/外侧牵拉痛', '大腿後側/外側牽拉痛', 'Posterior/Lateral Thigh Pulling Pain'),
          t('n5', '小腿肚酸胀抽筋', '小腿肚痠脹抽筋', 'Calf Tightness & Cramping'),
          t('n6', '下肢发麻/过电感', '下肢發麻/過電感', 'Leg Numbness / Tingling'),
          t('n7', '脚背/脚趾发麻', '腳背/腳趾發麻', 'Dorsal Foot / Toe Numbness'),
          t('n8', '下肢发力弱/踩棉花感', '下肢發力弱/踩棉花感', 'Leg Weakness / Unsteady Footing'),
          t('n9', '手臂放射痛', '手臂放射痛', 'Arm Radiating Pain'),
          t('n10', '手指发麻（拇指/食指/小指）', '手指發麻（拇指/食指/小指）', 'Finger Numbness / Tingling'),
          t('n11', '夜间睡觉手麻醒', '夜間睡覺手麻醒', 'Nocturnal Hand Numbness'),
        ],
      },
      {
        id: 'ln-upper',
        label: { zhCN: '上肢关节', zhTW: '上肢關節', en: 'Upper Extremity Joints' },
        tags: [
          t('n12', '网球肘（肘外侧痛）', '網球肘（肘外側痛）', 'Tennis Elbow (Lateral Epicondylitis)'),
          t('n13', '高尔夫球肘（肘内侧痛）', '高爾夫球肘（肘內側痛）', 'Golfer’s Elbow (Medial Epicondylitis)'),
          t('n14', '手腕腱鞘炎/撑地痛', '手腕腱鞘炎/撐地痛', 'Wrist Tendinitis / Weight-Bearing Pain'),
          t('n15', '手指关节僵痛', '手指關節僵痛', 'Finger Joint Stiffness & Pain'),
        ],
      },
      {
        id: 'ln-lower',
        label: { zhCN: '下肢与足踝关节', zhTW: '下肢與足踝關節', en: 'Lower Extremity & Foot' },
        tags: [
          t('n16', '膝关节前侧痛（上下楼痛）', '膝關節前側痛（上下樓痛）', 'Anterior Knee Pain (Stairs)'),
          t('n17', '膝关节内侧/外侧痛', '膝關節內側/外側痛', 'Medial / Lateral Knee Pain'),
          t('n18', '蹲起膝盖弹响/卡顿', '蹲起膝蓋彈響/卡頓', 'Knee Clicking / Catching on Squat'),
          t('n19', '半月板/韧带旧伤不适', '半月板/韌帶舊傷不適', 'Old Meniscus / Ligament Injury Ache'),
          t('n20', '胫骨前肌痛', '脛骨前肌痛', 'Shin Splints / Anterior Tibialis Pain'),
          t('n21', '跟腱炎/脚后跟痛', '阿基里斯腱炎/腳後跟痛', 'Achilles Tendinitis / Heel Pain'),
          t('n22', '足底筋膜炎（晨起下地痛）', '足底筋膜炎（晨起下地痛）', 'Plantar Fasciitis (Morning Heel Pain)'),
          t('n23', '踝关节习惯性崴脚/不稳', '踝關節習慣性扭傷/不穩', 'Chronic Ankle Instability / Sprains'),
          t('n24', '大脚趾拇外翻痛', '大腳趾拇趾外翻痛', 'Hallux Valgus / Bunion Pain'),
        ],
      },
    ],
  },

  /* ==========================================================================
   * 分类 5：体态与侧弯专项
   * ======================================================================== */
  {
    id: 'posture_scoliosis',
    label: { zhCN: '体态与侧弯专项', zhTW: '體態與側彎專項', en: 'Posture & Scoliosis' },
    subGroups: [
      {
        id: 'ps-upper',
        label: { zhCN: '头颈肩胸体态', zhTW: '頭頸肩胸體態', en: 'Upper Body Posture' },
        tags: [
          t('p1', '头前倾（探颈）', '頭前傾（烏龜頸）', 'Forward Head Posture'),
          t('p2', '头部习惯性歪斜', '頭部習慣性歪斜', 'Habitual Head Tilt'),
          t('p3', '圆肩驼背', '圓肩駝背', 'Rounded Shoulders & Kyphosis'),
          t('p4', '富贵包', '富貴包', 'Dowager’s Hump'),
          t('p5', '高低肩（左高）', '高低肩（左高）', 'Uneven Shoulders (Left High)'),
          t('p6', '高低肩（右高）', '高低肩（右高）', 'Uneven Shoulders (Right High)'),
          t('p7', '翼状肩胛', '翼狀肩胛', 'Winged Scapula'),
          t('p8', '胸腔塌陷/打不开', '胸腔塌陷/打不開', 'Collapsed Ribcage / Tight Chest'),
          t('p9', '肋骨外翻', '肋骨外翻', 'Rib Flare'),
          t('p10', '躯干左右旋转不对称', '軀幹左右旋轉不對稱', 'Torso Rotational Asymmetry'),
        ],
      },
      {
        id: 'ps-lower',
        label: { zhCN: '腰盆腿足体态', zhTW: '腰盆腿足體態', en: 'Pelvis, Legs & Feet' },
        tags: [
          t('p11', '身体中线明显歪斜', '身體中線明顯歪斜', 'Visible Midline Shift'),
          t('p12', '骨盆前倾', '骨盆前傾', 'Anterior Pelvic Tilt'),
          t('p13', '骨盆后倾', '骨盆後傾', 'Posterior Pelvic Tilt'),
          t('p14', '骨盆侧倾/旋转', '骨盆側傾/旋轉', 'Pelvic Obliquity / Rotation'),
          t('p15', '假胯宽', '假胯寬', 'Lateral Hip Prominence'),
          t('p16', '功能性长短腿', '功能性長短腿', 'Functional Leg Length Discrepancy'),
          t('p17', '结构性长短腿', '結構性長短腿', 'Structural Leg Length Discrepancy'),
          t('p18', 'X型腿', 'X型腿', 'Knock Knees (Genu Valgum)'),
          t('p19', 'O型腿', 'O型腿', 'Bowlegs (Genu Varum)'),
          t('p20', '膝超伸', '膝超伸', 'Knee Hyperextension'),
          t('p21', '扁平足/足弓塌陷', '扁平足/足弓塌陷', 'Flat Feet / Fallen Arches'),
          t('p22', '高足弓', '高足弓', 'High Arches'),
          t('p23', '足跟内外翻', '足跟內外翻', 'Heel Inversion / Eversion'),
          t('p24', '左右鞋底磨损严重不均', '左右鞋底磨損嚴重不均', 'Uneven Shoe Sole Wear'),
        ],
      },
      {
        id: 'ps-scoliosis',
        label: { zhCN: '脊柱侧弯分型', zhTW: '脊柱側彎分型', en: 'Scoliosis Patterns' },
        tags: [
          t('p25', 'C型脊柱侧弯', 'C型脊柱側彎', 'C-Shaped Scoliosis'),
          t('p26', 'S型脊柱侧弯', 'S型脊柱側彎', 'S-Shaped Scoliosis'),
          t('p27', '胸椎段侧弯', '胸椎段側彎', 'Thoracic Scoliosis'),
          t('p28', '腰椎段侧弯', '腰椎段側彎', 'Lumbar Scoliosis'),
          t('p29', '胸腰联合段侧弯', '胸腰聯合段側彎', 'Thoracolumbar Scoliosis'),
          t('p30', '弯腰剃刀背（背部高低隆起）', '彎腰剃刀背（背部高低隆起）', 'Rib Hump on Forward Bend'),
          t('p31', '青少年发育期侧弯', '青少年發育期側彎', 'Adolescent Scoliosis'),
          t('p32', '成人陈旧性侧弯', '成人陳舊性側彎', 'Adult Chronic Scoliosis'),
        ],
      },
    ],
  },

  /* ==========================================================================
   * 分类 6：呼吸睡眠与全身不适
   * ======================================================================== */
  {
    id: 'breath_sleep',
    label: { zhCN: '呼吸睡眠与全身不适', zhTW: '呼吸睡眠與全身不適', en: 'Breathing, Sleep & Systemic' },
    subGroups: [
      {
        id: 'bs-breath',
        label: { zhCN: '呼吸与心肺空间', zhTW: '呼吸與心肺空間', en: 'Breathing & Chest Space' },
        tags: [
          t('s1', '呼吸短浅/吸气吸不满', '呼吸短淺/吸氣吸不滿', 'Shallow Breathing / Air Hunger'),
          t('s2', '常感胸闷气短/爱叹气', '常感胸悶氣短/愛嘆氣', 'Chest Tightness / Frequent Sighing'),
          t('s3', '仰卧胸口压迫感', '仰臥胸口壓迫感', 'Chest Compression Lying Supine'),
        ],
      },
      {
        id: 'bs-sleep',
        label: { zhCN: '睡眠问题', zhTW: '睡眠問題', en: 'Sleep Issues' },
        tags: [
          t('s4', '无法自然平躺睡觉', '無法自然平躺睡覺', 'Unable to Lie Flat Comfortably'),
          t('s5', '入睡困难', '入睡困難', 'Difficulty Falling Asleep'),
          t('s6', '夜间频繁翻身找姿势', '夜間頻繁翻身找姿勢', 'Frequent Tossing & Turning'),
          t('s7', '睡醒腰酸背痛颈僵', '睡醒腰痠背痛頸僵', 'Waking Up Sore & Stiff'),
          t('s8', '多梦易醒/睡眠浅', '多夢易醒/睡眠淺', 'Light / Fragmented Sleep'),
        ],
      },
      {
        id: 'bs-systemic',
        label: { zhCN: '全身机能与其它', zhTW: '全身機能與其它', en: 'Systemic & History' },
        tags: [
          t('s9', '久坐极易疲劳犯困', '久坐極易疲勞犯睏', 'Rapid Fatigue Sitting'),
          t('s10', '慢性全身乏力感', '慢性全身乏力感', 'Chronic Low Energy / Fatigue'),
          t('s11', '结构性胃胀/消化不良', '結構性胃脹/消化不良', 'Structural Bloating / Indigestion'),
          t('s12', '生理期痛经伴严重腰酸', '生理期經痛伴嚴重腰痠', 'Menstrual Cramps with Low Back Ache'),
          t('s13', '陈旧性运动损伤后遗症', '陳舊性運動損傷後遺症', 'Old Sports Injury Sequelae'),
          t('s14', '跌倒/外伤史', '跌倒/外傷史', 'History of Falls / Trauma'),
          t('s15', '脊柱或骨科术后遗留不适', '脊柱或骨科術後遺留不適', 'Post-Surgical Residual Discomfort'),
        ],
      },
    ],
  },
];

export interface VisitTagCategory {
  id:
    | 'imp_back'
    | 'imp_head_neck'
    | 'imp_lumbar_pelvis'
    | 'imp_limbs_nerves'
    | 'imp_posture_scoliosis'
    | 'imp_breath_sleep'
    | 'unwinding'
    | 'home_care';
  label: { zhCN: string; zhTW: string; en: string };
  subGroups: TagSubGroup[];
}

const MIRRORED_CATEGORY_LABELS: Record<
  ClientTagCategory['id'],
  { zhCN: string; zhTW: string; en: string }
> = {
  back: { zhCN: '背部与脊柱痛改善', zhTW: '背部與脊柱痛改善', en: 'Back & Spine Improved' },
  head_neck: { zhCN: '头颈肩颌改善', zhTW: '頭頸肩頜改善', en: 'Head, Neck & Jaw Improved' },
  lumbar_pelvis: { zhCN: '腰臀骨盆改善', zhTW: '腰臀骨盆改善', en: 'Low Back & Pelvis Improved' },
  limbs_nerves: { zhCN: '四肢神经改善', zhTW: '四肢神經改善', en: 'Limbs & Nerves Improved' },
  posture_scoliosis: {
    zhCN: '体态与侧弯改善',
    zhTW: '體態與側彎改善',
    en: 'Posture & Scoliosis Improved',
  },
  breath_sleep: {
    zhCN: '呼吸睡眠与全身改善',
    zhTW: '呼吸睡眠與全身改善',
    en: 'Breath, Sleep & General Improved',
  },
};

const SYMPTOM_TO_IMPROVEMENT_MAP = new Map<string, TrilingualTag>();

/**
 * 与上方 6 大临床症状分类 1 对 1 完全镜像的改善标签库：
 * 每个症状（如「中胸椎段僵硬疼痛」）自动对应「中胸椎段僵硬疼痛改善」三语标签
 */
const MIRRORED_IMPROVEMENT_CATEGORIES: VisitTagCategory[] = CLIENT_NOTE_TAG_CATEGORIES.map(
  (cat) => ({
    id: `imp_${cat.id}` as VisitTagCategory['id'],
    label: MIRRORED_CATEGORY_LABELS[cat.id],
    subGroups: cat.subGroups.map((group) => ({
      id: `imp_${group.id}`,
      label: group.label,
      tags: group.tags.map((symTag) => {
        const impTag: TrilingualTag = {
          id: `imp_${symTag.id}`,
          zhCN: `${symTag.zhCN}改善`,
          zhTW: `${symTag.zhTW}改善`,
          en: `${symTag.en} Improved`,
        };
        SYMPTOM_TO_IMPROVEMENT_MAP.set(symTag.id, impTag);
        return impTag;
      }),
    })),
  }),
);

/** 快捷录入到访记录 / 新建档首次留言的 8 大分类三语标签库（前 6 类与症状 1:1 镜像 + 解旋阶段 + 日常叮嘱） */
export const VISIT_NOTE_TAG_CATEGORIES: VisitTagCategory[] = [
  ...MIRRORED_IMPROVEMENT_CATEGORIES,
  {
    id: 'unwinding',
    label: { zhCN: '解旋反应与阶段', zhTW: '解旋反應與階段', en: 'Unwinding & Phase' },
    subGroups: [
      {
        id: 'vu-phase',
        label: { zhCN: '解旋与恢复进度说明', zhTW: '解旋與恢復進度說明', en: 'Unwinding & Recovery Notes' },
        tags: [
          t('v4', '出现轻微解旋反应（属正常恢复）', '出現輕微解旋反應（屬正常恢復）', 'Mild Unwinding Response (Normal Recovery)'),
          t('vu1', '进入良性解旋（Unwinding）阶段', '進入良性解旋（Unwinding）階段', 'Entered Positive Unwinding Phase'),
          t('vu2', '旧伤部位短暂微酸属正常解旋', '舊傷部位短暫微痠屬正常解旋', 'Brief Old-Injury Ache (Normal Unwinding)'),
          t('vu3', '结构正在深层重组，勿过度紧张', '結構正在深層重組，勿過度緊張', 'Deep Structural Re-org — Stay Relaxed'),
          t('vu4', '解旋后体态比之前更稳固', '解旋後體態比之前更穩固', 'Posture More Stable Post-Unwinding'),
          t('vu5', '今日为巩固稳定期调整', '今日為鞏固穩定期調整', 'Stabilization & Consolidation Session'),
          t('vu6', '首次建立基线，反应良好', '首次建立基線，反應良好', 'Initial Baseline Set — Great Response'),
          t('vu7', '整体恢复进度非常理想', '整體恢復進度非常理想', 'Excellent Overall Recovery Progress'),
          t('vu8', '建议配合密集阶段继续推进', '建議配合密集階段繼續推進', 'Recommend Continuing Intensive Phase'),
        ],
      },
    ],
  },
  {
    id: 'home_care',
    label: { zhCN: '日常起居与复查叮嘱', zhTW: '日常起居與複查叮囑', en: 'Home Care & Follow-Up' },
    subGroups: [
      {
        id: 'vh-sit-stand',
        label: { zhCN: '坐姿 · 站姿 · 选鞋', zhTW: '坐姿 · 站姿 · 選鞋', en: 'Sit · Stand · Footwear' },
        tags: [
          t('v5', '叮嘱加用楔形坐垫', '叮囑加用楔形坐墊', 'Advised Wedge Seat Cushion'),
          t('v6', '叮嘱禁跷二郎腿/软沙发', '叮囑禁翹二郎腿/軟沙發', 'Avoid Leg-Crossing & Soft Sofas'),
          t('v8', '已协助检查鞋子/加足跟垫', '已協助檢查鞋子/加足跟墊', 'Checked Shoes / Added Heel Lift'),
          t('vh1', '坐姿保持臀部高过膝盖', '坐姿保持臀部高過膝蓋', 'Keep Hips Higher Than Knees Sitting'),
          t('vh2', '切勿刻意用力挺胸，保持自然放松', '切勿刻意用力挺胸，保持自然放鬆', 'Do Not Force Chest Out — Stay Relaxed'),
          t('vh3', '选平底硬支撑鞋、避免软底气垫鞋', '選平底硬支撐鞋、避免軟底氣墊鞋', 'Wear Firm Flat Shoes / Avoid Soft Cushion'),
          t('vh4', '久坐每 45 分钟起身走动', '久坐每 45 分鐘起身走動', 'Stand & Walk Every 45 Mins'),
        ],
      },
      {
        id: 'vh-sleep-plan',
        label: { zhCN: '睡眠 · 运动 · 复查周期', zhTW: '睡眠 · 運動 · 複查週期', en: 'Sleep · Activity · Follow-Up' },
        tags: [
          t('v7', '叮嘱浴巾法重测枕头高度', '叮囑浴巾法重測枕頭高度', 'Re-Test Pillow Height with Towel'),
          t('vh5', '避免睡过软塌陷床垫', '避免睡過軟塌陷床墊', 'Avoid Overly Soft / Sagging Mattress'),
          t('vh6', '多喝温水，今日避免剧烈负重训练', '多喝溫水，今日避免劇烈負重訓練', 'Hydrate & Avoid Heavy Lifting Today'),
          t('vh7', '建议 2–3 天后复查巩固', '建議 2–3 天後複查鞏固', 'Follow-Up Suggested in 2–3 Days'),
          t('vh8', '建议 3–5 天后复查', '建議 3–5 天後複查', 'Follow-Up Suggested in 3–5 Days'),
          t('vh9', '建议 1 周后复查', '建議 1 週後複查', 'Follow-Up Suggested in 1 Week'),
          t('vh10', '建议 2 周后定期维护', '建議 2 週後定期維護', 'Maintenance Check in 2 Weeks'),
        ],
      },
    ],
  },
];

/** 快捷录入到访记录时的全部平铺三语标签（向后兼容） */
export const VISIT_QUICK_NOTE_TAGS: TrilingualTag[] = VISIT_NOTE_TAG_CATEGORIES.flatMap((cat) =>
  cat.subGroups.flatMap((g) => g.tags),
);

/** 兼容系统自动生成的初始记录、早期简短标签及通用改善/体态/活动度标签（确保 100% 历史记录可双向翻译） */
const SYSTEM_COMPAT_TAGS: TrilingualTag[] = [
  t('sys1', '首次单次体验消费', '首次單次體驗消費', 'Initial Single Trial Session'),
  t('sys2', '第 1 次结构矫正', '第 1 次結構矯正', '1st Structural Correction Session'),
  t('sys3', '初始购课建档', '初始購課建檔', 'Initial Package Onboarding'),
  t('sys4', '圆肩', '圓肩', 'Rounded Shoulders'),
  t('sys5', '驼背', '駝背', 'Kyphosis / Hunchback'),
  t('sys6', '颈部歪斜', '頸部歪斜', 'Neck Tilt'),
  t('sys7', '身体中线歪斜', '身體中線歪斜', 'Midline Shift'),
  t('sys8', '胸腔压迫/塌陷', '胸腔壓迫/塌陷', 'Collapsed Ribcage'),
  t('sys9', '长短腿', '長短腿', 'Leg Length Discrepancy'),
  // 早期通用体态与力学改善标签
  t('v1', '呼吸明显变深', '呼吸明顯變深', 'Noticeably Deeper Breathing'),
  t('v2', '中线回正', '中線回正', 'Midline Re-Centered'),
  t('v3', '胸腔打开', '胸腔打開', 'Ribcage Opened Up'),
  t('v4_short', '出现轻微解旋反应', '出現輕微解旋反應', 'Mild Unwinding Response'),
  t('vg1', '自然轻松站直', '自然輕鬆站直', 'Effortless Upright Stance'),
  t('vg2', '头前倾明显回正', '頭前傾明顯回正', 'Forward Head Realigned'),
  t('vg3', '圆肩驼背明显改善', '圓肩駝背明顯改善', 'Rounded Shoulders Improved'),
  t('vg4', '高低肩趋于水平', '高低肩趨於水平', 'Shoulders More Level'),
  t('vg5', '脊柱侧弯弧度变小', '脊柱側彎弧度變小', 'Scoliosis Curve Reduced'),
  t('vg6', '骨盆前倾/旋转改善', '骨盆前傾/旋轉改善', 'Pelvic Tilt / Rotation Improved'),
  t('vg7', '长短腿趋于等长', '長短腿趨於等長', 'Leg Length More Balanced'),
  t('vg8', '富贵包变平变软', '富貴包變平變軟', 'Dowager Hump Flattened'),
  t('vg9', '今日源头错位已精准复位', '今日源頭錯位已精準復位', 'Root Misalignment Precisely Reset'),
  t('vg10', '今日骨盆已归位', '今日骨盆已歸位', 'Pelvis Realigned Today'),
  t('vg11', '第一肋骨已松解复位', '第一肋骨已鬆解復位', '1st Rib Released & Reset'),
  t('vg12', '硬脊膜张力明显释放', '硬脊膜張力明顯釋放', 'Meningeal Tension Released'),
  t('vg13', '崩塌侧已顺利解旋切换', '崩塌側已順利解旋切換', 'Breakdown Side Successfully Switched'),
  t('vg14', '全身骨骼杠杆支撑感增强', '全身骨骼槓桿支撐感增強', 'Stronger Natural Skeletal Support'),
  // 早期疼痛与麻木缓解标签
  t('vp1', '腰部疼痛明显减轻', '腰部疼痛明顯減輕', 'Low Back Pain Noticeably Reduced'),
  t('vp2', '颈肩僵硬大幅松解', '頸肩僵硬大幅鬆解', 'Neck & Shoulder Stiffness Relieved'),
  t('vp2_alt', '肩颈僵硬明显缓解', '肩頸僵硬明顯緩解', 'Neck & Shoulder Stiffness Noticeably Relieved'),
  t('vp3', '上背/膏肓痛缓解', '上背/膏肓痛緩解', 'Upper Back / Scapular Pain Eased'),
  t('vp4', '下背酸胀感消失', '下背痠脹感消失', 'Lower Back Ache Cleared'),
  t('vp5', '偏头痛/头晕减轻', '偏頭痛/頭暈減輕', 'Migraine / Dizziness Reduced'),
  t('vp6', '骶髂/尾骨压痛减弱', '骶髂/尾骨壓痛減弱', 'SI Joint / Tailbone Tenderness Reduced'),
  t('vp7', '急性闪腰/落枕当场松解', '急性閃腰/落枕當場鬆解', 'Acute Spasm / Stiff Neck Released'),
  t('vp8', '弯腰/转身卡痛消失', '彎腰/轉身卡痛消失', 'Bending / Twisting Catch Pain Gone'),
  t('vp9', '臀腿放射痛/坐骨神经痛减轻', '臀腿放射痛/坐骨神經痛減輕', 'Sciatica / Leg Radiating Pain Eased'),
  t('vp10', '手臂/手指发麻缓解', '手臂/手指發麻緩解', 'Arm / Finger Numbness Relieved'),
  t('vp11', '肩关节抬手疼痛减轻', '肩關節抬手疼痛減輕', 'Overhead Shoulder Pain Reduced'),
  t('vp12', '膝盖上下楼痛感缓解', '膝蓋上下樓痛感緩解', 'Knee Stair Pain Reduced'),
  t('vp13', '手腕/脚踝发力更稳', '手腕/腳踝發力更穩', 'Wrist / Ankle Stability Improved'),
  t('vp14', '颞下颌弹响/面部紧绷减轻', '顳下頜彈響/面部緊繃減輕', 'TMJ Clicking / Jaw Tension Eased'),
  // 早期呼吸、睡眠与关节活动度标签
  t('vb1', '吸气更顺畅、胸闷消失', '吸氣更順暢、胸悶消失', 'Smoother Inhale / Chest Tightness Gone'),
  t('vb2', '鼻腔通气感变好', '鼻腔通氣感變好', 'Improved Nasal Airflow'),
  t('vb3', '平躺背部贴床更轻松', '平躺背部貼床更輕鬆', 'Lying Flat Much More Comfortable'),
  t('vb4', '夜间翻身减少、睡眠变深', '夜間翻身減少、睡眠變深', 'Deeper Sleep / Less Tossing'),
  t('vb5', '晨起腰背僵硬减轻', '晨起腰背僵硬減輕', 'Less Morning Stiffness'),
  t('vb6', '转头/仰头角度明显增大', '轉頭/仰頭角度明顯增大', 'Increased Neck Rotation / Extension Range'),
  t('vb7', '举臂过头更轻松顺畅', '舉臂過頭更輕鬆順暢', 'Easier Overhead Arm Reach'),
  t('vb8', '深蹲/下蹲幅度明显加大', '深蹲/下蹲幅度明顯加大', 'Deeper Squat / Mobility Unlocked'),
  t('vb9', '走路步态更轻盈稳定', '走路步態更輕盈穩定', 'Lighter, More Stable Gait'),
  t('vb10', '核心与四肢发力更均衡', '核心與四肢發力更均衡', 'More Balanced Core & Limb Power'),
  t('vb11', '体态对称性提升（备赛/训练）', '體態對稱性提升（備賽/訓練）', 'Improved Symmetry (Prep / Training)'),
  t('vb12', '身体整体轻盈感明显', '身體整體輕盈感明顯', 'Whole Body Feels Lighter'),
];

export const ALL_KNOWN_TAGS: TrilingualTag[] = [
  ...CLIENT_NOTE_TAG_CATEGORIES.flatMap((cat) => cat.subGroups.flatMap((g) => g.tags)),
  ...VISIT_QUICK_NOTE_TAGS,
  ...SYSTEM_COMPAT_TAGS,
];

/**
 * 严格保持字符长度 1:1 的归一化函数：
 * 统一大小写、全角/半角括号与斜杠、破折号，便于在原文中按精确坐标剥离已知标签。
 */
function normalizeKeepLength(s: string): string {
  return s
    .toLowerCase()
    .replace(/（/g, '(')
    .replace(/）/g, ')')
    .replace(/／/g, '/')
    .replace(/：/g, ':')
    .replace(/[–—]/g, '-');
}

function normKey(s: string): string {
  return normalizeKeepLength(s).trim().replace(/\s+/g, ' ');
}

const TAG_LOOKUP_MAP = new Map<string, TrilingualTag>();
const PATTERN_MAP = new Map<string, TrilingualTag>();

function registerVariant(text: string, tag: TrilingualTag) {
  const key = normKey(text);
  if (!key) return;
  if (!TAG_LOOKUP_MAP.has(key)) {
    TAG_LOOKUP_MAP.set(key, tag);
  }
  const exactNorm = normalizeKeepLength(text.trim());
  if (exactNorm && !PATTERN_MAP.has(exactNorm)) {
    PATTERN_MAP.set(exactNorm, tag);
  }
}

for (const item of ALL_KNOWN_TAGS) {
  registerVariant(item.zhCN, item);
  registerVariant(item.zhTW, item);
  registerVariant(item.en, item);
  // 同时注册 OpenCC 简繁转换变体（覆盖港式/台式异体字如 痠/酸、頸/颈、轉/转 等）
  registerVariant(cnToTwConv(item.zhCN), item);
  registerVariant(twToCnConv(item.zhTW), item);
}

/** 最长优先子串匹配表（保证「中胸椎段僵硬疼痛改善」优先于「中胸椎段僵硬疼痛」匹配） */
const SORTED_TAG_PATTERNS: Array<{ pattern: string; tag: TrilingualTag; isAsciiOnly: boolean }> =
  Array.from(PATTERN_MAP.entries())
    .map(([pattern, tag]) => ({
      pattern,
      tag,
      isAsciiOnly: /^[\x20-\x7e]+$/.test(pattern),
    }))
    .sort((a, b) => b.pattern.length - a.pattern.length);

function isWordChar(ch: string | undefined): boolean {
  return Boolean(ch && /[a-z0-9]/i.test(ch));
}

export interface ExtractedNotesResult {
  tags: TrilingualTag[];
  freeTexts: string[];
}

/**
 * 最长优先子串扫描提取算法：
 * 即使标签后面直接跟空格和手写文字（例如「轉頭/仰頭角度明顯增大 Suggest to walk more!」），
 * 也能精准剥离出已知标签并保留剩余手写自由备注。
 */
export function extractTagsAndFreeText(rawNotes: string): ExtractedNotesResult {
  const input = String(rawNotes || '');
  if (!input.trim()) return { tags: [], freeTexts: [] };

  const normInput = normalizeKeepLength(input);
  const used = new Array<boolean>(input.length).fill(false);
  const found: Array<{ index: number; tag: TrilingualTag }> = [];

  for (const { pattern, tag, isAsciiOnly } of SORTED_TAG_PATTERNS) {
    const pLen = pattern.length;
    if (pLen === 0 || pLen > normInput.length) continue;

    let searchFrom = 0;
    while (searchFrom <= normInput.length - pLen) {
      const idx = normInput.indexOf(pattern, searchFrom);
      if (idx === -1) break;
      searchFrom = idx + 1;

      // 英文纯 ASCII 标签需要检查左右词边界，避免误截取英文单词中间片段
      if (isAsciiOnly) {
        if (isWordChar(normInput[idx - 1]) || isWordChar(normInput[idx + pLen])) {
          continue;
        }
      }

      let overlaps = false;
      for (let i = idx; i < idx + pLen; i++) {
        if (used[i]) {
          overlaps = true;
          break;
        }
      }
      if (overlaps) continue;

      for (let i = idx; i < idx + pLen; i++) {
        used[i] = true;
      }
      found.push({ index: idx, tag });
      searchFrom = idx + pLen;
    }
  }

  // 按原文出现顺序排列并按 tag.id 去重
  found.sort((a, b) => a.index - b.index);
  const seenIds = new Set<string>();
  const tags: TrilingualTag[] = [];
  for (const entry of found) {
    if (!seenIds.has(entry.tag.id)) {
      seenIds.add(entry.tag.id);
      tags.push(entry.tag);
    }
  }

  // 收集未被标签占用的剩余手写自由文本片段
  const freeTexts: string[] = [];
  let cursor = 0;
  while (cursor < input.length) {
    if (used[cursor]) {
      cursor++;
      continue;
    }
    const start = cursor;
    while (cursor < input.length && !used[cursor]) {
      cursor++;
    }
    const chunk = input.slice(start, cursor);
    const cleanedSegments = chunk
      .split(/[、;；\n]+/)
      .map((seg) => seg.replace(/^[\s,，、;；·•-]+|[\s,，、;；·•]+$/g, '').trim())
      .filter(Boolean);
    freeTexts.push(...cleanedSegments);
  }

  return { tags, freeTexts };
}

export function getTagLabel(tag: TrilingualTag, lang: Language): string {
  if (lang === 'en') return tag.en;
  if (lang === 'zh-TW') return tag.zhTW;
  return tag.zhCN;
}

export function getCategoryLabel(
  label: { zhCN: string; zhTW: string; en: string },
  lang: Language,
): string {
  if (lang === 'en') return label.en;
  if (lang === 'zh-TW') return label.zhTW;
  return label.zhCN;
}

export function matchKnownTag(token: string): TrilingualTag | undefined {
  return TAG_LOOKUP_MAP.get(normKey(token));
}

/** 根据客户当前已勾选/建档的症状备注，返回一一对应的「已改善」镜像标签列表 */
export function getMirroredImprovementTagsForSymptoms(symptomNotes?: string): TrilingualTag[] {
  if (!symptomNotes || !symptomNotes.trim()) return [];
  const { tags } = extractTagsAndFreeText(symptomNotes);
  const seen = new Set<string>();
  const matched: TrilingualTag[] = [];
  for (const symTag of tags) {
    const impTag = SYMPTOM_TO_IMPROVEMENT_MAP.get(symTag.id);
    if (impTag && !seen.has(impTag.id)) {
      seen.add(impTag.id);
      matched.push(impTag);
    }
  }
  return matched;
}

export function splitNoteTokens(text: string): string[] {
  return text
    .split(/[、,，;；]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** 判断某标签（无论当初是用简/繁/英哪一种语言存的，也无论是否紧跟手写文本）是否已存在于备注中 */
export function isTagSelectedInNotes(notes: string, tag: TrilingualTag): boolean {
  const { tags } = extractTagsAndFreeText(notes);
  return tags.some((item) => item.id === tag.id);
}

/** 切换标签选中态（自动用顿号「、」规范分隔，兼容跨语言去重与移除，不破坏手写自由文本） */
export function toggleTrilingualTagInNotes(
  notes: string,
  tag: TrilingualTag,
  lang: Language,
): string {
  const { tags, freeTexts } = extractTagsAndFreeText(notes);
  const existingIdx = tags.findIndex((item) => item.id === tag.id);
  const nextTags = [...tags];
  if (existingIdx >= 0) {
    nextTags.splice(existingIdx, 1);
  } else {
    nextTags.push(tag);
  }
  const parts = [...nextTags.map((item) => getTagLabel(item, lang)), ...freeTexts];
  return parts.join('、');
}

export interface ParsedNoteChip {
  text: string;
  isTag: boolean;
}

/** 将客户或到访的 notes 文本拆分为「已翻译标准胶囊标签 + 手写自由文本」 */
export function parseNotesForDisplay(
  notes: string,
  lang: Language,
  fallbackConvert: (s: string) => string,
): ParsedNoteChip[] {
  const { tags, freeTexts } = extractTagsAndFreeText(notes);
  return [
    ...tags.map((tag) => ({ text: getTagLabel(tag, lang), isTag: true })),
    ...freeTexts.map((txt) => ({
      text: lang === 'en' ? txt : fallbackConvert(txt),
      isTag: false,
    })),
  ];
}
