/* Fictional inputs, independent samples per check, arbitrary common units. */
(function(root){
  'use strict';
  function example(budget,weights,matrix,en,zh) {
    const local=([decision,h,t])=>({version:1,decision,budget,history:[],
      hypotheses:h.map((name,i)=>({name,weight:weights[i]})),
      tests:t.map((name,i)=>({name,cost:matrix[i][0],yes:matrix[i].slice(1)}))});
    return {en:local(en),zh:local(zh)};
  }
  const examples={
    launch:example(3,[4,4,2],[[1,65,65,25],[2,85,20,75],[2,75,80,10],[1,70,30,35]],[
      'What is the main reason so few people use our open-source project?',
      ['Low visibility','Setup friction','Weak demand'],
      ['Do 3 of 5 target readers want a trial after a one-line pitch?',
      'Can 4 of 5 new users finish setup without help?',
      'Do 3 of 5 users return after a guided trial?',
      'Are referral visits below the launch target?']
    ],[
      '开源项目使用者很少，最主要的原因是什么？',
      ['曝光不足','上手困难','需求较弱'],
      ['一句话介绍后，5 位目标读者中至少有 3 位愿意试用吗？',
      '5 位新用户中至少有 4 位能独立完成首次配置吗？',
      '引导试用后，5 位用户中至少有 3 位会回来吗？',
      '外部引荐访问量低于发布目标吗？']
    ]),
    research:example(3,[1,1,1],[[2,85,25,20],[1,20,80,20],[1,10,20,85]],[
      'What best explains the increase in exam scores after a course redesign?',
      ['Better lessons','Different intake','Grading drift'],
      ['Does the gain persist in a matched class under blind grading?',
      'Was the new group already ahead on a separate entry test?',
      'Do archived answers score higher under the new rubric?']
    ],[
      '课程改版后成绩提高，主要原因是什么？',
      ['教学改善','生源变化','评分变化'],
      ['匹配背景并盲评后，独立班级还能观察到提升吗？',
      '另一批学生的入学摸底成绩已经更高了吗？',
      '在新评分标准下，往年答卷得分更高吗？']
    ])
  };
  if(typeof module==='object' && module.exports) module.exports=examples;
  else root.MethodForkExamples=examples;
})(globalThis);
