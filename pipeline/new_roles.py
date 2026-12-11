# Eight additional roles: id -> (category, name_zh, name_en, blurb_en, title_regex, tasks)
# task = (regex, level, name_en, why_en)
NEW = {
 'sales': ('Sales & service', '销售代表', 'Sales Representative', 'Finds customers, visits them and closes deals against a monthly target.', r'销售|业务员|业务代表|客户经理|置业顾问|销售顾问', [
  (r'开发|拓展|开拓|寻找', 'Y', 'Prospect for new customers', 'Software finds and scores leads. Choosing whom to chase is still judgment.'),
  (r'拜访|上门|出差|走访', 'G', 'Visit customers in person', 'Face-to-face selling needs someone in the room.'),
  (r'谈判|签约|签订|成交|促成', 'G', 'Negotiate and close deals', 'Persuasion and concessions at the final step stay human.'),
  (r'报价|方案|介绍产品|产品介绍', 'Y', 'Prepare quotes and proposals', 'Drafts generate quickly. Pricing calls need a person.'),
  (r'维护|回访|关系|老客户', 'G', 'Maintain client relationships', 'Repeat business rests on trust.'),
  (r'录入|报表|CRM|记录|统计', 'R', 'Log activity and report numbers', 'CRMs record and summarize automatically.'),
  (r'回款|收款|账款', 'Y', 'Chase payments', 'Reminders automate. Difficult conversations do not.'),
 ]),
 'purchasing': ('Operations', '采购专员', 'Purchasing Specialist', 'Sources suppliers, negotiates prices and keeps materials arriving on time.', r'采购', [
  (r'询价|比价|报价', 'R', 'Collect and compare quotes', 'Price comparison across suppliers is easy to automate.'),
  (r'供应商.*(开发|评估|管理)|寻找供应商|开发供应商', 'Y', 'Find and evaluate suppliers', 'Software shortlists. Site visits and judgment stay human.'),
  (r'谈判|议价|合同', 'G', 'Negotiate prices and contracts', 'Bargaining and contract liability stay with a person.'),
  (r'订单|下单|跟单|交期|到货', 'R', 'Place and track purchase orders', 'ERP systems raise and track orders automatically.'),
  (r'库存|计划|需求', 'Y', 'Plan demand and stock', 'Forecasts come from software. Exceptions need a buyer.'),
  (r'异常|质量|退货|对账', 'Y', 'Resolve delivery and quality issues', 'Tools flag problems. Sorting them out takes calls.'),
 ]),
 'warehouse': ('Operations', '仓库管理员', 'Warehouse Keeper', 'Receives, stores and ships goods and keeps the stock count right.', r'仓库|仓管|库管|仓储', [
  (r'入库|出库|收货|发货', 'G', 'Receive and ship goods', 'Physical handling on the floor.'),
  (r'盘点|清点', 'Y', 'Count stock', 'Scanners and RFID speed this up. Someone still walks the aisles.'),
  (r'账|系统|录入|单据', 'R', 'Keep stock records', 'Inventory systems update records as goods move.'),
  (r'报表|统计', 'R', 'Report stock levels', 'Generated directly from the system.'),
  (r'整理|摆放|5S|安全', 'G', 'Organize and keep the space safe', 'Physical upkeep on site.'),
  (r'叉车|搬运|装卸', 'G', 'Move goods and run equipment', 'Hands-on work, partly mechanized in large warehouses.'),
 ]),
 'worker': ('Operations', '普工 / 操作工', 'Production Worker', 'Runs machines and assembles products on a factory line.', r'普工|操作工|作业员|装配工|包装工|流水线', [
  (r'操作|机器|设备|机台', 'Y', 'Operate machines', 'Automation is spreading line by line. Many stations still need an operator.'),
  (r'装配|组装|包装', 'G', 'Assemble and pack products', 'Dexterous handwork is costly to automate on small runs.'),
  (r'检查|检验|自检', 'Y', 'Check own output', 'Vision systems catch more defects. Operators still check.'),
  (r'记录|报表|填写', 'R', 'Fill in production records', 'Machines can log output directly.'),
  (r'5S|清洁|卫生|安全', 'G', 'Keep the station clean and safe', 'Physical work on the floor.'),
  (r'倒班|夜班|加班', 'G', 'Work shifts', 'Presence is the job.'),
 ]),
 'driver': ('Operations', '司机', 'Driver', 'Drives goods or people and keeps the vehicle in shape.', r'司机|驾驶员', [
  (r'驾驶|运输|送货|配送|接送', 'G', 'Drive and deliver', 'Autonomous driving is limited to trials. Road work stays human for now.'),
  (r'装卸|搬运', 'G', 'Load and unload', 'Physical work at each stop.'),
  (r'保养|维护|检查车辆|车辆', 'G', 'Maintain the vehicle', 'Hands-on checks and repairs.'),
  (r'路线|调度|规划', 'R', 'Plan routes', 'Navigation and dispatch software already do this.'),
  (r'单据|签收|记录', 'R', 'Handle delivery paperwork', 'Digital signatures and apps replace paper.'),
  (r'安全|遵守|交通', 'G', 'Drive safely and follow rules', 'Responsibility on the road rests with the driver.'),
 ]),
 'teacher': ('Education', '教师 / 培训师', 'Teacher', 'Prepares lessons, teaches classes and follows each student.', r'教师|老师|讲师|培训师|助教', [
  (r'备课|教案|课件', 'Y', 'Prepare lessons and slides', 'Generators draft materials fast. Fitting them to a class is the teacher.'),
  (r'授课|上课|讲课|教学', 'G', 'Teach in class', 'Holding a room and adapting live is human work.'),
  (r'批改|作业|试卷|考试', 'R', 'Grade homework and tests', 'Objective questions grade automatically, essays increasingly so.'),
  (r'家长|沟通|家校', 'G', 'Talk with parents', 'Trust and difficult conversations stay personal.'),
  (r'辅导|答疑|学情|跟进', 'Y', 'Tutor and track progress', 'Software tracks progress. Motivation comes from people.'),
  (r'教研|课程研发|课程设计', 'Y', 'Develop curriculum', 'Tools help draft. Pedagogy is a judgment call.'),
  (r'招生|续费|咨询', 'G', 'Enrol and retain students', 'Selling to families depends on relationships.'),
 ]),
 'pm': ('Tech & data', '产品经理', 'Product Manager', 'Decides what to build, writes the specs and gets the team to ship it.', r'产品经理|产品专员|产品助理|产品运营', [
  (r'需求|调研|用户研究', 'Y', 'Research user needs', 'Software clusters feedback. Deciding what matters is human.'),
  (r'原型|PRD|文档|需求文档', 'Y', 'Write specs and prototypes', 'Drafts and mockups generate quickly. Trade-offs are yours.'),
  (r'规划|路线图|版本', 'G', 'Plan the roadmap', 'Prioritizing under uncertainty is the core of the job.'),
  (r'协调|推进|跟进|沟通', 'G', 'Coordinate design, engineering and business', 'Getting people aligned depends on trust.'),
  (r'数据|分析|指标', 'R', 'Track product metrics', 'Dashboards and alerts are automated.'),
  (r'竞品|市场', 'Y', 'Analyze competitors', 'Tools gather information. Reading strategy takes judgment.'),
 ]),
 'engineer': ('Tech & data', '机械 / 电气工程师', 'Mechanical & Electrical Engineer', 'Designs equipment, draws plans and solves problems on site.', r'机械工程师|电气工程师|结构工程师|自动化工程师|设备工程师|工艺工程师|机械设计|电气设计', [
  (r'设计|方案|选型', 'Y', 'Design machines and systems', 'Generative design suggests options. Engineering sign-off stays human.'),
  (r'图纸|CAD|SolidWorks|制图|绘图', 'Y', 'Produce drawings', 'CAD tools automate much of the drafting.'),
  (r'调试|安装|现场', 'G', 'Install and commission on site', 'Hands-on work at the machine.'),
  (r'故障|维修|维护|排查', 'G', 'Troubleshoot failures', 'Diagnosis on real equipment needs a person.'),
  (r'BOM|物料|清单', 'R', 'Prepare bills of materials', 'Generated from the design model.'),
  (r'文档|报告|技术资料', 'R', 'Write technical documents', 'Drafting documentation automates well.'),
  (r'改进|优化|降本', 'Y', 'Improve processes and cut cost', 'Analysis tools help. Changes on the line need an engineer.'),
 ]),
}
CATEGORY = {'cashier': 'Finance', 'accountant': 'Finance', 'cs': 'Sales & service', 'telesales': 'Sales & service', 'trade': 'Sales & service',
 'hr': 'People & admin', 'admin': 'People & admin', 'newmedia': 'Marketing & design', 'designer': 'Marketing & design',
 'dev': 'Tech & data', 'data': 'Tech & data', 'qc': 'Operations'}
# match priority: first wins
ORDER = ['cashier', 'accountant', 'telesales', 'cs', 'trade', 'hr', 'admin', 'newmedia', 'pm', 'data', 'dev', 'engineer', 'designer', 'qc', 'purchasing', 'warehouse', 'driver', 'worker', 'teacher', 'sales']
