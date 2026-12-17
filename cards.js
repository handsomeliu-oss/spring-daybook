(function () {
  'use strict';

  window.CARD_TYPES = {
    task: {
      name: '今日小任务',
      overline: '今日任务',
      icon: '#i-task',
      note: '完成后不必打卡，开心就算数。',
      tone: 'sakura'
    },
    question: {
      name: '趣味问题',
      overline: '趣味问题',
      icon: '#i-question',
      note: '不用回答给任何人，答案留给自己就好。',
      tone: 'mint'
    },
    quote: {
      name: '浪漫签语',
      overline: '今日签语',
      icon: '#i-quote',
      note: '把这句话夹进今天的手账里。',
      tone: 'champagne'
    },
    surprise: {
      name: '可爱惊喜',
      overline: '温馨提示',
      icon: '#i-gift',
      note: '这是一张没有使用期限的好心情券。',
      tone: 'lilac'
    },
    hint: {
      name: '隐藏暗示',
      overline: '今日发现',
      icon: '#i-secret',
      note: '嘘，读到这里的人知道就好。',
      tone: 'berry'
    }
  };

  window.SECRET_CARDS = [
    { id: 'task-01', type: 'task', text: '给今天的自己买一颗糖，草莓味优先。' },
    { id: 'task-02', type: 'task', text: '路过镜子时，认真夸一句今天的自己。' },
    { id: 'task-03', type: 'task', text: '拍下一朵路过时让你停顿两秒的云。' },
    { id: 'task-04', type: 'task', text: '把歌单里最喜欢的一首，完整听完。' },
    { id: 'task-05', type: 'task', text: '给桌面留出一小块只放喜欢东西的地方。' },
    { id: 'task-06', type: 'task', text: '今天试着走一条没走过的小路，哪怕只多绕十步。' },
    { id: 'task-07', type: 'task', text: '选一件最喜欢的衣服穿，不为任何场合，只为自己。' },
    { id: 'task-08', type: 'task', text: '喝一杯温热的饮品，慢慢喝完第一口。' },
    { id: 'task-09', type: 'task', text: '给手机换上今天看着最顺眼的壁纸。' },
    { id: 'task-10', type: 'task', text: '找一个舒服的姿势发五分钟呆，不许有负罪感。' },
    { id: 'task-11', type: 'task', text: '把今天遇到的一件小事，记进只有自己知道的备忘录。' },
    { id: 'task-12', type: 'task', text: '睡前把头发揉乱一点点，然后对自己说：今天辛苦啦。' },

    { id: 'question-01', type: 'question', text: '如果今天有一种专属气味，你觉得会是什么？' },
    { id: 'question-02', type: 'question', text: '最近有没有哪句话，让你偷偷开心了很久？' },
    { id: 'question-03', type: 'question', text: '如果可以给今天加一个标点符号，你会选什么？' },
    { id: 'question-04', type: 'question', text: '哪一种天气，最容易让你想把时间调慢一点？' },
    { id: 'question-05', type: 'question', text: '你的理想周末，是热闹一点，还是安静一点？' },
    { id: 'question-06', type: 'question', text: '如果现在能收到一条不重要的消息，你最希望是谁发来的废话？' },
    { id: 'question-07', type: 'question', text: '最近有什么东西，让你产生了「这个好可爱」的念头？' },
    { id: 'question-08', type: 'question', text: '如果可以拥有一种没什么用但很可爱的小魔法，你想要什么？' },
    { id: 'question-09', type: 'question', text: '你觉得，一个人身上最加分的瞬间通常发生在什么时候？' },
    { id: 'question-10', type: 'question', text: '今天的你，更像一杯热可可，还是一杯气泡水？' },
    { id: 'question-11', type: 'question', text: '如果此刻可以瞬移到任何地方待十分钟，你会选哪里？' },
    { id: 'question-12', type: 'question', text: '最近一次忍不住笑出来，是因为什么？' },

    { id: 'quote-01', type: 'quote', text: '有趣的人，总会让平凡的一天变得特别一点。' },
    { id: 'quote-02', type: 'quote', text: '不必每一页都写满，留白也是手账的一部分。' },
    { id: 'quote-03', type: 'quote', text: '可爱的不是世界，是你看见世界时亮起来的眼睛。' },
    { id: 'quote-04', type: 'quote', text: '慢一点没关系，花也不是同一天开的。' },
    { id: 'quote-05', type: 'quote', text: '有些好心情，是从一句「今天也不错」开始的。' },
    { id: 'quote-06', type: 'quote', text: '被认真记住的小事，会悄悄长成温柔的底气。' },
    { id: 'quote-07', type: 'quote', text: '生活偶尔潦草，但你可以永远偏爱细节。' },
    { id: 'quote-08', type: 'quote', text: '今天没发生什么大事，也可能是一个很好的日子。' },
    { id: 'quote-09', type: 'quote', text: '愿你拥有把普通日子过成纪念日的能力。' },
    { id: 'quote-10', type: 'quote', text: '恰到好处的期待，是生活偷偷放进兜里的糖。' },
    { id: 'quote-11', type: 'quote', text: '你不需要时时刻刻都闪闪发光，偶尔做一颗软绵绵的云也很好。' },
    { id: 'quote-12', type: 'quote', text: '所有恰逢其时的相遇，都值得被写进今日手账。' },

    { id: 'surprise-01', type: 'surprise', text: '温馨提示：今天的可爱额度似乎已经超标。' },
    { id: 'surprise-02', type: 'surprise', text: '检测到一位今日幸运嘉宾，系统建议立刻奖励自己一杯甜的。' },
    { id: 'surprise-03', type: 'surprise', text: '恭喜发现一枚好心情彩蛋，有效期：今天一整天。' },
    { id: 'surprise-04', type: 'surprise', text: '经手账屋鉴定，你今天笑起来应该会很好看。' },
    { id: 'surprise-05', type: 'surprise', text: '偷偷发放一张「理直气壮偷懒五分钟」体验券。' },
    { id: 'surprise-06', type: 'surprise', text: '叮，今日份的小偏爱已送达，请记得签收。' },
    { id: 'surprise-07', type: 'surprise', text: '你的今日气场：软乎乎，但很有主见。' },
    { id: 'surprise-08', type: 'surprise', text: '研究发现，看到这张卡片的人，今天会撞见一件小确幸。' },
    { id: 'surprise-09', type: 'surprise', text: '给你的小提醒：你比自己以为的更有趣一点。' },
    { id: 'surprise-10', type: 'surprise', text: '手账屋今日观测结果：有一颗星星，正偏心地朝你眨眼。' },
    { id: 'surprise-11', type: 'surprise', text: '今日隐藏成就已解锁：在普通的一天里，依然保持可爱。' },
    { id: 'surprise-12', type: 'surprise', text: '奖励一朵不凋谢的小花，别在今天的衣领上刚刚好。' },

    { id: 'hint-01', type: 'hint', text: '有人觉得，今天认识一个有趣的人还不错。' },
    { id: 'hint-02', type: 'hint', text: '有时候，期待一个人的回复也是一件很有趣的事。' },
    { id: 'hint-03', type: 'hint', text: '手账屋的灯亮得比平时久一点，好像有人在认真准备什么。' },
    { id: 'hint-04', type: 'hint', text: '原来「刚好都在线」，也是需要一点点运气的。' },
    { id: 'hint-05', type: 'hint', text: '页面的角落好像多了几颗星星，可能是有人偷偷摆好的。' },
    { id: 'hint-06', type: 'hint', text: '如果一句话被反复删改，那它大概比看起来更认真。' },
    { id: 'hint-07', type: 'hint', text: '有些人聊天时不自觉放慢打字速度，只是舍不得太快结束。' },
    { id: 'hint-08', type: 'hint', text: '这里没有惊天动地的大秘密，只有一点点被藏好的偏爱。' },
    { id: 'hint-09', type: 'hint', text: '听说，认真做出来的小东西，会替人记住第一次聊天的心情。' },
    { id: 'hint-10', type: 'hint', text: '今天的风向哪边吹不重要，重要的是有人想知道你今天开不开心。' },
    { id: 'hint-11', type: 'hint', text: '世界这么大，能在同一天认识一个合拍的人，概率其实很小。' },
    { id: 'hint-12', type: 'hint', text: '有些心意不用说得太满，留在刚好的位置，才最让人心动。' }
  ];
})();
