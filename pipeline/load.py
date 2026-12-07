import pandas as pd
FAM={
 'cashier':('出纳','出纳'),
 'accountant':('会计','会计|核算|账务|记账'),
 'cs':('客服专员','客服|客户服务'),
 'hr':('招聘/人事专员','招聘|人事|HR|人力资源'),
 'admin':('行政/文员','行政|前台|文员'),
 'newmedia':('新媒体运营','新媒体|短视频|自媒体|内容运营'),
 'telesales':('电话销售','电话销售|电销'),
 'trade':('外贸业务员','外贸|跨境'),
 'dev':('软件开发工程师','开发工程师|Java|前端|后端|程序员|Python'),
 'designer':('平面设计师','设计师|美工|平面设计'),
 'data':('数据分析师','数据分析'),
 'qc':('质检员','质检|品检|QC'),
}
def load(d='samples'):
    dfs=[]
    for y in range(2020,2027):
        x=pd.read_csv(f'{d}/s{y}.csv',dtype=str,keep_default_na=False); x['year']=y; dfs.append(x)
    df=pd.concat(dfs,ignore_index=True)
    df['fam']=''
    for k,(n,p) in reversed(list(FAM.items())):
        df.loc[df['招聘岗位'].str.contains(p,regex=True),'fam']=k
    return df
