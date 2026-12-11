"""Add English labels to jobmirror.json. Usage: python3 english.py ../web/src/data/jobmirror.json"""
import json, sys

FAM = {
 'cashier': ('Cashier', 'Handles cash, bank deposits and daily ledgers for a company.'),
 'accountant': ('Accountant', 'Keeps the books, closes the month and files taxes.'),
 'cs': ('Customer Service Rep', 'Answers customers by phone and chat and resolves their problems.'),
 'hr': ('HR & Recruiting Specialist', 'Finds candidates, runs onboarding and keeps payroll records straight.'),
 'admin': ('Office Administrator', 'Runs the front desk, supplies, meetings and paperwork.'),
 'newmedia': ('Social Media Operator', 'Writes posts, edits short videos and grows brand accounts.'),
 'telesales': ('Telesales Rep', 'Calls lists of prospects and closes sales by phone.'),
 'trade': ('Foreign Trade Rep', 'Wins overseas buyers and moves export orders from quote to shipment.'),
 'dev': ('Software Developer', 'Builds and maintains web and backend systems.'),
 'designer': ('Graphic Designer', 'Produces posters, product images and brand visuals.'),
 'data': ('Data Analyst', 'Pulls data, builds reports and explains what the numbers mean.'),
 'qc': ('Quality Inspector', 'Checks materials and finished goods against spec on the factory floor.'),
}

TASKS = {
 'cashier': [
  ('Record cash and bank journals', 'Fixed rules and digital inputs. Accounting software with bank feeds books these automatically.'),
  ('Reconcile bank statements', 'Line-by-line matching. Auto-reconciliation tools already do this well.'),
  ('Review expense claims and invoices', 'OCR and rules catch most issues. Exceptions and compliance calls still need a person.'),
  ('Handle and safeguard cash', 'Physical cash and the liability for it stay with a person.'),
  ('Visit banks and tax offices', 'Requires showing up in person, signing, or holding the security key.'),
  ('Prepare daily cash reports', 'Template-based summaries that software can generate and annotate.'),
  ('File and archive records', 'Digital filing is automatic. Paper records still need hands.'),
 ],
 'accountant': [
  ('Post journal entries', 'Standard entries follow clear rules and are increasingly generated automatically.'),
  ('Prepare financial statements', 'Pulling and summarizing figures is highly templated.'),
  ('File taxes and plan tax strategy', 'Filing can be automated. Planning involves judgment and legal liability.'),
  ('Analyze costs and budgets', 'Software produces the numbers fast. Explaining them to the business takes a person.'),
  ('Support audits and internal controls', 'Means talking to auditors and standing behind the conclusions.'),
  ('Check expenses and invoices', 'Rules handle the first pass. Edge cases need human judgment.'),
  ('Advise other departments', 'Explaining finance to colleagues depends on trust and context.'),
 ],
 'cs': [
  ('Answer routine questions online', 'Chatbots and knowledge bases already cover most common questions.'),
  ('Run follow-up and satisfaction calls', 'Voice bots can place these calls at scale and log the answers.'),
  ('Log and tag tickets', 'Conversations can be transcribed, tagged and turned into tickets automatically.'),
  ('Handle complaints and disputes', 'Calming people down and deciding on concessions needs a person.'),
  ('Troubleshoot complex cases', 'Software finds candidate fixes. Pushing other teams to act still takes a person.'),
  ('Maintain customer relationships', 'Long-term trust is built by people.'),
  ('Collect product feedback', 'Software can cluster feedback. Deciding what matters is a human call.'),
 ],
 'hr': [
  ('Post jobs and screen resumes', 'Resume parsing and first-round matching are widely automated.'),
  ('Schedule interviews', 'Calendar coordination and reminders are handled by tools.'),
  ('Interview and make hiring calls', 'Judging people and owning the hire stays human.'),
  ('Track attendance and run payroll', 'Rule-based calculations that HR systems complete on their own.'),
  ('Process onboarding and exits', 'Mostly online workflows, with exceptions handled by a person.'),
  ('Manage employee relations', 'Resolving conflict and keeping morale up depends on people.'),
  ('Write policies and processes', 'Software can draft them. Making them fit the company takes a person.'),
 ],
 'admin': [
  ('Draft and organize documents', 'Drafting, formatting and summarizing are what generative tools do best.'),
  ('Compile attendance and stats', 'Rule-based counting that runs automatically.'),
  ('Organize meetings and take minutes', 'Minutes can be generated. Running the room cannot.'),
  ('Greet visitors at the front desk', 'Face-to-face reception and on-the-spot problem solving.'),
  ('Buy supplies and track assets', 'Ordering and price checks automate easily. Vendor relationships do not.'),
  ('Keep the office running', 'Physical upkeep that requires someone on site.'),
  ('Plan team events', 'Organizing and hosting people in person.'),
 ],
 'newmedia': [
  ('Write posts and copy', 'Drafts come cheap now. Brand voice and judgment still need an editor.'),
  ('Shoot and edit short video', 'Editing tools are improving fast. Ideas and on-camera presence remain human.'),
  ('Publish and maintain accounts', 'Scheduling and basic replies can run on autopilot.'),
  ('Analyze performance and report', 'Pulling platform data and writing reports is largely automated.'),
  ('Plan campaigns', 'Software can propose a plan. Pulling resources together takes a person.'),
  ('Run communities and engage fans', 'Bots can reply. A community needs a real host.'),
  ('Work with partners and creators', 'Negotiation and relationships depend on people.'),
 ],
 'telesales': [
  ('Screen lists and make calls', 'Voice bots can handle first-pass outbound calls in bulk.'),
  ('Pitch with a standard script', 'Scripted product explanations are easy to automate.'),
  ('Dig into customer needs', 'Software helps prepare. Good follow-up questions come from people.'),
  ('Negotiate and close', 'Persuasion and trade-offs at the final step need a person.'),
  ('Log leads and follow-ups', 'CRMs record and remind automatically.'),
  ('Look after repeat clients', 'Ongoing relationships rely on trust.'),
 ],
 'trade': [
  ('Reply to inquiries in English', 'Machine translation and writing assistants are already very good.'),
  ('Find buyers and channels', 'Software can gather leads in bulk. Choosing the right ones is a judgment call.'),
  ('Negotiate prices and contracts', 'Pricing and contract liability stay with a person.'),
  ('Track orders and shipping papers', 'Documents generate automatically. Problems still need someone to sort them out.'),
  ('Keep clients happy after sale', 'Cross-cultural trust is built by people.'),
  ('Attend trade fairs and visit clients', 'You have to be there.'),
 ],
 'dev': [
  ('Write application code', 'Coding assistants write a lot of it. Correctness and architecture remain your responsibility.'),
  ('Test and debug', 'Tools write tests and point at bugs. Hard failures still need a person.'),
  ('Analyze requirements and design systems', 'Understanding the business and making trade-offs is human work.'),
  ('Write documentation', 'API docs and READMEs can be generated.'),
  ('Maintain and optimize systems', 'Tools suggest fixes. Production decisions are yours.'),
  ('Coordinate with other teams', 'Aligning goals and getting things shipped depends on people.'),
 ],
 'designer': [
  ('Design posters and print materials', 'Image generators turn these around in minutes.'),
  ('Make product images and store pages', 'Generated product imagery is already used at scale.'),
  ('Build brand identity', 'Positioning and taste are human decisions.'),
  ('Design interfaces', 'Tools offer layouts. Experience trade-offs need a designer.'),
  ('Meet clients and pitch ideas', 'Reading what a client wants and winning them over is personal.'),
  ('Retouch and prepare assets', 'Retouching and cut-outs are mature automated features.'),
 ],
 'data': [
  ('Clean and pull data', 'Assistants write the SQL and cleaning scripts.'),
  ('Build reports and dashboards', 'Automated reporting and generated charts are standard.'),
  ('Find business insights', 'Tools produce a first read. Business judgment comes from people.'),
  ('Define metrics and data plans', 'Requires knowing the goals and owning the definitions.'),
  ('Model and forecast', 'AutoML builds most models. Choosing the question and explaining results is human.'),
  ('Present findings to stakeholders', 'Influencing decisions depends on people.'),
 ],
 'qc': [
  ('Inspect appearance and dimensions', 'Machine vision has replaced part of this on standardized lines.'),
  ('Record results and reports', 'Data can be captured and reported automatically.'),
  ('Sample incoming and finished goods', 'Automated testing is spreading. Non-standard items still need people.'),
  ('Handle defective products', 'Ruling on defects and acting on the floor carries accountability.'),
  ('Analyze and fix quality issues', 'Software helps trace causes. Making fixes stick takes a person.'),
  ('Apply standards and certifications', 'Audits and external certification need a responsible person.'),
 ],
}

SKILL = {'Excel/Office': 'Excel / Office', '财务软件': 'Accounting software', '英语': 'English', 'AI 工具': 'AI tools', 'Python': 'Python',
 'SQL': 'SQL', 'PS/AI 设计软件': 'Adobe suite', '剪辑': 'Video editing', '普通话': 'Spoken Mandarin', '驾照': "Driver's license",
 '数据分析': 'Data analysis', '沟通能力': 'Communication', '抗压': 'Resilience', 'Java': 'Java', '前端框架': 'Vue / React', '证书': 'Certification'}

ACTIONS = {
 'R': 'Hand it off. Learn the tool that does it and spend the hours you save elsewhere.',
 'Y': 'Work alongside it. Let software draft, and own the review and the final call.',
 'G': 'Lean in. This is where you are hard to replace, so collect proof of it.',
}

if __name__ == "__main__":
  p = sys.argv[1]
  d = json.load(open(p, encoding='utf-8'))
  for f in d['families']:
      f['name_en'], f['blurb_en'] = FAM[f['id']]
      for t, (n, w) in zip(f['tasks'], TASKS[f['id']]):
          t['name_en'], t['why_en'] = n, w
      for s in f['skills']:
          s['name_en'] = SKILL.get(s['name'], s['name'])
  d['actions_en'] = ACTIONS
  json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
  print('ok')
