window.DEFAULT_HISTORY_DATA = {
  "meta": {
    "title": "汉末三国人物与事件图谱（示例）",
    "description": "演示智能体整理史料后输出的前端友好型时序事件知识图谱数据包",
    "generated_at": "2026-12-08",
    "time_range": {
      "min_year": 184,
      "max_year": 234
    }
  },
  "persons": {
    "p_liubei": {
      "id": "p_liubei",
      "name": "刘备",
      "aliases": [
        "玄德",
        "刘豫州",
        "刘皇叔",
        "汉昭烈帝"
      ],
      "era": "汉末三国 · 蜀汉",
      "birth_year": 161,
      "death_year": 223,
      "faction": "蜀汉",
      "summary": "蜀汉开国皇帝，以仁德与韧性著称，串联起早期桃园结义与中后期联吴抗曹、入蜀立国等核心事件。",
      "attributes": {
        "origin": "涿郡涿县",
        "titles": [
          "左将军",
          "领益州牧",
          "汉中王",
          "皇帝"
        ]
      },
      "event_ids": [
        "e_taoyuan",
        "e_guandu",
        "e_longzhong",
        "e_chibi",
        "e_yizhou",
        "e_yiling"
      ],
      "relation_ids": [
        "r_liu_guan",
        "r_liu_zhang",
        "r_liu_zhuge"
      ]
    },
    "p_zhuge": {
      "id": "p_zhuge",
      "name": "诸葛亮",
      "aliases": [
        "孔明",
        "卧龙",
        "武乡侯",
        "诸葛丞相",
        "忠武侯"
      ],
      "era": "汉末三国 · 蜀汉",
      "birth_year": 181,
      "death_year": 234,
      "faction": "蜀汉",
      "summary": "蜀汉丞相，隆中对提出三分天下战略，促成孙刘联盟，晚年北伐卒于五丈原。",
      "attributes": {
        "origin": "琅琊阳都",
        "titles": [
          "军师中郎将",
          "丞相",
          "武乡侯"
        ]
      },
      "event_ids": [
        "e_longzhong",
        "e_chibi",
        "e_yizhou",
        "e_wuzhangyuan"
      ],
      "relation_ids": [
        "r_liu_zhuge",
        "r_zhuge_pang"
      ]
    },
    "p_guanyu": {
      "id": "p_guanyu",
      "name": "关羽",
      "aliases": [
        "云长",
        "美髯公",
        "前将军",
        "壮缪侯"
      ],
      "era": "汉末三国 · 蜀汉",
      "birth_year": 160,
      "death_year": 220,
      "faction": "蜀汉",
      "summary": "蜀汉五虎上将之首，曾短期依附曹操并在官渡之战斩颜良，后镇守荆州，败走麦城。",
      "attributes": {
        "origin": "河东解县",
        "titles": [
          "汉寿亭侯",
          "荡寇将军",
          "前将军"
        ]
      },
      "event_ids": [
        "e_taoyuan",
        "e_guandu",
        "e_chibi",
        "e_xiangfan"
      ],
      "relation_ids": [
        "r_liu_guan"
      ]
    },
    "p_zhangfei": {
      "id": "p_zhangfei",
      "name": "张飞",
      "aliases": [
        "翼德",
        "车骑将军",
        "桓侯"
      ],
      "era": "汉末三国 · 蜀汉",
      "birth_year": 167,
      "death_year": 221,
      "faction": "蜀汉",
      "summary": "蜀汉名将，随刘备起兵，长坂坡断后、入川破张郃，夷陵之战前夕遇害。",
      "attributes": {
        "origin": "涿郡",
        "titles": [
          "新亭侯",
          "巴西太守",
          "车骑将军"
        ]
      },
      "event_ids": [
        "e_taoyuan",
        "e_chibi",
        "e_yizhou"
      ],
      "relation_ids": [
        "r_liu_zhang"
      ]
    },
    "p_caocao": {
      "id": "p_caocao",
      "name": "曹操",
      "aliases": [
        "孟德",
        "阿瞒",
        "魏武帝",
        "曹丞相"
      ],
      "era": "东汉末年 · 曹魏",
      "birth_year": 155,
      "death_year": 220,
      "faction": "曹魏",
      "summary": "挟天子以令诸侯，官渡之战统一北方，赤壁之战受挫后奠定曹魏基业。",
      "attributes": {
        "origin": "沛国谯县",
        "titles": [
          "司空",
          "丞相",
          "魏王"
        ]
      },
      "event_ids": [
        "e_guandu",
        "e_chibi",
        "e_xiangfan"
      ],
      "relation_ids": [
        "r_cao_sima"
      ]
    },
    "p_sunquan": {
      "id": "p_sunquan",
      "name": "孙权",
      "aliases": [
        "仲谋",
        "吴大帝",
        "孙讨虏"
      ],
      "era": "汉末三国 · 东吴",
      "birth_year": 182,
      "death_year": 252,
      "faction": "东吴",
      "summary": "东吴建立者，赤壁之战决策抗曹，后期夺回荆州并在夷陵之战顶住刘备反扑。",
      "attributes": {
        "origin": "吴郡富春",
        "titles": [
          "讨虏将军",
          "吴王",
          "大皇帝"
        ]
      },
      "event_ids": [
        "e_chibi",
        "e_xiangfan",
        "e_yiling"
      ],
      "relation_ids": [
        "r_sun_zhou",
        "r_sun_lusu"
      ]
    },
    "p_zhouyu": {
      "id": "p_zhouyu",
      "name": "周瑜",
      "aliases": [
        "公瑾",
        "周郎",
        "周都督"
      ],
      "era": "汉末三国 · 东吴",
      "birth_year": 175,
      "death_year": 210,
      "faction": "东吴",
      "summary": "东吴大都督，赤壁之战主帅，采纳黄盖火攻之计大破曹军。",
      "attributes": {
        "origin": "庐江舒县",
        "titles": [
          "中护军",
          "偏将军",
          "南郡太守"
        ]
      },
      "event_ids": [
        "e_chibi"
      ],
      "relation_ids": [
        "r_sun_zhou"
      ]
    },
    "p_lusu": {
      "id": "p_lusu",
      "name": "鲁肃",
      "aliases": [
        "子敬",
        "鲁都督"
      ],
      "era": "汉末三国 · 东吴",
      "birth_year": 172,
      "death_year": 217,
      "faction": "东吴",
      "summary": "东吴战略家，力主孙刘联盟共同抗曹，赤壁前后积极奔走促成联合。",
      "attributes": {
        "origin": "临淮东城",
        "titles": [
          "赞军校尉",
          "汉昌太守",
          "横江将军"
        ]
      },
      "event_ids": [
        "e_chibi"
      ],
      "relation_ids": [
        "r_sun_lusu"
      ]
    },
    "p_pangtong": {
      "id": "p_pangtong",
      "name": "庞统",
      "aliases": [
        "士元",
        "凤雏"
      ],
      "era": "汉末三国 · 蜀汉",
      "birth_year": 179,
      "death_year": 214,
      "faction": "蜀汉",
      "summary": "与诸葛亮齐名（卧龙凤雏），辅佐刘备取益州，围攻雒城时中流矢身亡。",
      "attributes": {
        "origin": "荆州襄阳",
        "titles": [
          "军师中郎将",
          "靖侯"
        ]
      },
      "event_ids": [
        "e_yizhou"
      ],
      "relation_ids": [
        "r_zhuge_pang"
      ]
    },
    "p_simayi": {
      "id": "p_simayi",
      "name": "司马懿",
      "aliases": [
        "仲达",
        "晋宣帝",
        "司马太傅"
      ],
      "era": "三国 · 曹魏",
      "birth_year": 179,
      "death_year": 251,
      "faction": "曹魏",
      "summary": "曹魏重臣与军事统帅，曾献策联合东吴夹击关羽，后在五丈原与诸葛亮长期对峙。",
      "attributes": {
        "origin": "河内温县",
        "titles": [
          "抚军大将军",
          "大将军",
          "太傅"
        ]
      },
      "event_ids": [
        "e_xiangfan",
        "e_wuzhangyuan"
      ],
      "relation_ids": [
        "r_cao_sima"
      ]
    }
  },
  "events": {
    "e_taoyuan": {
      "id": "e_taoyuan",
      "title": "涿郡起兵与义结",
      "type": "alliance",
      "time": {
        "raw": "中平元年（184年）",
        "year": 184,
        "sort_key": 1840200,
        "precision": "year"
      },
      "location": "幽州涿郡",
      "summary": "黄巾起义爆发，刘备在涿郡招兵买马，关羽、张飞追随左右，三人寝则同床，恩若兄弟。",
      "participants": [
        {
          "person_id": "p_liubei",
          "role": "首领",
          "alias_used": "刘备"
        },
        {
          "person_id": "p_guanyu",
          "role": "核心将领",
          "alias_used": "关羽"
        },
        {
          "person_id": "p_zhangfei",
          "role": "核心将领",
          "alias_used": "张飞"
        }
      ],
      "citations": [
        {
          "source": "《三国志·蜀书·关羽传》",
          "quote": "先主于乡里合徒众，而羽与张飞为之御侮。……寝则同床，恩若兄弟。",
          "confidence": "high"
        }
      ]
    },
    "e_guandu": {
      "id": "e_guandu",
      "title": "官渡之战（白马解围）",
      "type": "battle",
      "time": {
        "raw": "建安五年（200年）",
        "year": 200,
        "sort_key": 2000400,
        "precision": "year"
      },
      "location": "官渡 / 白马",
      "summary": "曹操与袁绍决战于官渡。此前刘备兵败投袁绍，关羽暂居曹营并在白马斩杀袁军大将颜良，随后辞曹归刘。",
      "participants": [
        {
          "person_id": "p_caocao",
          "role": "曹军统帅",
          "alias_used": "曹公"
        },
        {
          "person_id": "p_guanyu",
          "role": "先锋斩颜良",
          "alias_used": "关羽"
        },
        {
          "person_id": "p_liubei",
          "role": "依附袁绍",
          "alias_used": "刘备"
        }
      ],
      "citations": [
        {
          "source": "《三国志·蜀书·关羽传》",
          "quote": "羽望见良麾盖，策马刺良于万众之中，斩其首还，绍诸将莫能当者，遂解白马围。",
          "confidence": "high"
        }
      ]
    },
    "e_longzhong": {
      "id": "e_longzhong",
      "title": "三顾茅庐与隆中对",
      "type": "political_meeting",
      "time": {
        "raw": "建安十二年冬（207年）",
        "year": 207,
        "sort_key": 2071100,
        "precision": "approximate"
      },
      "location": "隆中（襄阳 / 南阳存疑）",
      "summary": "刘备三顾茅庐拜访诸葛亮，诸葛亮分析天下大势，提出跨有荆益、外结孙权、待时北伐的三分天下战略。",
      "participants": [
        {
          "person_id": "p_liubei",
          "role": "访客 / 主公",
          "alias_used": "刘豫州"
        },
        {
          "person_id": "p_zhuge",
          "role": "受访者 / 策士",
          "alias_used": "诸葛亮"
        }
      ],
      "citations": [
        {
          "source": "《三国志·蜀书·诸葛亮传》",
          "quote": "凡三往，乃见。因屏人曰：‘汉室倾颓，奸臣窃命……’",
          "confidence": "high"
        }
      ]
    },
    "e_chibi": {
      "id": "e_chibi",
      "title": "赤壁之战",
      "type": "battle",
      "time": {
        "raw": "建安十三年冬（208年）",
        "year": 208,
        "sort_key": 2081100,
        "precision": "month"
      },
      "location": "长江赤壁（今湖北赤壁）",
      "summary": "鲁肃促成孙刘联合，诸葛亮赴吴游说孙权，周瑜率吴军与刘备、关羽、张飞合力，以火攻大破曹操水陆大军，奠定三足鼎立雏形。",
      "participants": [
        {
          "person_id": "p_caocao",
          "role": "北军统帅（败方）",
          "alias_used": "曹操"
        },
        {
          "person_id": "p_sunquan",
          "role": "东吴主公",
          "alias_used": "孙权"
        },
        {
          "person_id": "p_zhouyu",
          "role": "联军前敌总指挥",
          "alias_used": "周瑜"
        },
        {
          "person_id": "p_lusu",
          "role": "联盟促成者",
          "alias_used": "鲁肃"
        },
        {
          "person_id": "p_liubei",
          "role": "联军盟主",
          "alias_used": "刘备"
        },
        {
          "person_id": "p_zhuge",
          "role": "使吴促盟",
          "alias_used": "诸葛亮"
        },
        {
          "person_id": "p_guanyu",
          "role": "水军将领",
          "alias_used": "关羽"
        },
        {
          "person_id": "p_zhangfei",
          "role": "随军将领",
          "alias_used": "张飞"
        }
      ],
      "citations": [
        {
          "source": "《三国志·吴书·周瑜传》",
          "quote": "时曹公军众已有疾病，初一交战，公军败退，引次江北。瑜等在南岸……放火烧船，延及岸上营落。",
          "confidence": "high"
        }
      ]
    },
    "e_yizhou": {
      "id": "e_yizhou",
      "title": "刘备入蜀取益州",
      "type": "campaign",
      "time": {
        "raw": "建安十六年至十九年（211–214年）",
        "year": 214,
        "sort_key": 2140500,
        "precision": "year"
      },
      "location": "益州（雒城 / 成都）",
      "summary": "庞统献策取西川，围攻雒城时中流矢阵亡；诸葛亮与张飞随后率军溯江入蜀会师，迫使刘璋投降，蜀汉基业初成。",
      "participants": [
        {
          "person_id": "p_liubei",
          "role": "主帅",
          "alias_used": "刘备"
        },
        {
          "person_id": "p_pangtong",
          "role": "随军军师（阵亡）",
          "alias_used": "庞统"
        },
        {
          "person_id": "p_zhuge",
          "role": "援军统帅",
          "alias_used": "诸葛亮"
        },
        {
          "person_id": "p_zhangfei",
          "role": "援军先锋",
          "alias_used": "张飞"
        }
      ],
      "citations": [
        {
          "source": "《三国志·蜀书·庞统传》",
          "quote": "进围雒县，统率众攻城，为流矢所中，卒，时年三十六。",
          "confidence": "high"
        }
      ]
    },
    "e_xiangfan": {
      "id": "e_xiangfan",
      "title": "襄樊之战与失荆州",
      "type": "battle",
      "time": {
        "raw": "建安二十四年（219年）",
        "year": 219,
        "sort_key": 2190800,
        "precision": "month"
      },
      "location": "襄阳 / 樊城 / 麦城",
      "summary": "关羽北伐樊城水淹七军威震华夏；司马懿建议曹操联吴袭关羽后方，孙权遣吕蒙白衣渡江夺取荆州，关羽败走麦城遇害。",
      "participants": [
        {
          "person_id": "p_guanyu",
          "role": "蜀军主帅（败亡）",
          "alias_used": "关羽"
        },
        {
          "person_id": "p_caocao",
          "role": "曹魏最高决策者",
          "alias_used": "魏王"
        },
        {
          "person_id": "p_simayi",
          "role": "献策联吴",
          "alias_used": "司马懿"
        },
        {
          "person_id": "p_sunquan",
          "role": "袭取荆州决策者",
          "alias_used": "孙权"
        }
      ],
      "citations": [
        {
          "source": "《晋书·宣帝纪》",
          "quote": "帝与蒋济言于太祖曰：‘于禁等为水所没，非战攻之失……可遣人劝权蹑其后，许割江南以封权，则樊围自解。’",
          "confidence": "medium"
        }
      ]
    },
    "e_yiling": {
      "id": "e_yiling",
      "title": "夷陵之战",
      "type": "battle",
      "time": {
        "raw": "章武元年—二年（221–222年）",
        "year": 222,
        "sort_key": 2220600,
        "precision": "month"
      },
      "location": "夷陵 / 猇亭",
      "summary": "刘备为报关羽之仇倾国伐吴，孙权任用陆逊为大都督火烧连营七百里，刘备败退白帝城，不久托孤病逝。",
      "participants": [
        {
          "person_id": "p_liubei",
          "role": "蜀军统帅（败方）",
          "alias_used": "先主"
        },
        {
          "person_id": "p_sunquan",
          "role": "东吴主公（胜方）",
          "alias_used": "孙权"
        }
      ],
      "citations": [
        {
          "source": "《三国志·蜀书·先主传》",
          "quote": "二年春正月，先主军还秭归，将军傅肜死之。……夏四月，先主殂于永安宫。",
          "confidence": "high"
        }
      ]
    },
    "e_wuzhangyuan": {
      "id": "e_wuzhangyuan",
      "title": "五丈原对峙",
      "type": "campaign",
      "time": {
        "raw": "建兴十二年（234年）",
        "year": 234,
        "sort_key": 2340800,
        "precision": "month"
      },
      "location": "渭南五丈原",
      "summary": "诸葛亮第五次北伐，与司马懿在五丈原对峙百余日，司马懿坚守不出，诸葛亮积劳成疾卒于军中。",
      "participants": [
        {
          "person_id": "p_zhuge",
          "role": "蜀军主帅（病逝）",
          "alias_used": "诸葛亮"
        },
        {
          "person_id": "p_simayi",
          "role": "魏军统帅",
          "alias_used": "司马懿"
        }
      ],
      "citations": [
        {
          "source": "《三国志·蜀书·诸葛亮传》",
          "quote": "亮与司马宣王对于渭南，每患粮不继，使己志不申，是以分兵屯田，为久驻之基……其年八月，亮疾病，卒于军。",
          "confidence": "high"
        }
      ]
    }
  },
  "relations": {
    "r_liu_guan": {
      "id": "r_liu_guan",
      "source": "p_liubei",
      "target": "p_guanyu",
      "label": "义兄弟 / 君臣",
      "citation": "《三国志·关羽传》：寝则同床，恩若兄弟。"
    },
    "r_liu_zhang": {
      "id": "r_liu_zhang",
      "source": "p_liubei",
      "target": "p_zhangfei",
      "label": "义兄弟 / 君臣",
      "citation": "《三国志·张飞传》：少与关羽俱事先主。"
    },
    "r_liu_zhuge": {
      "id": "r_liu_zhuge",
      "source": "p_liubei",
      "target": "p_zhuge",
      "label": "君臣（鱼水之欢）",
      "citation": "《三国志·诸葛亮传》：孤之有孔明，犹鱼之有水也。"
    },
    "r_zhuge_pang": {
      "id": "r_zhuge_pang",
      "source": "p_zhuge",
      "target": "p_pangtong",
      "label": "同僚 / 齐名",
      "citation": "《襄阳记》：卧龙凤雏，得一可安天下。"
    },
    "r_sun_zhou": {
      "id": "r_sun_zhou",
      "source": "p_sunquan",
      "target": "p_zhouyu",
      "label": "君臣 / 托付",
      "citation": "《三国志·周瑜传》：内事不决问张昭，外事不决问周瑜。"
    },
    "r_sun_lusu": {
      "id": "r_sun_lusu",
      "source": "p_sunquan",
      "target": "p_lusu",
      "label": "君臣 / 谋主",
      "citation": "《三国志·鲁肃传》：合榻对饮，定榻上策。"
    },
    "r_cao_sima": {
      "id": "r_cao_sima",
      "source": "p_caocao",
      "target": "p_simayi",
      "label": "君臣",
      "citation": "《晋书·宣帝纪》：太祖察帝有雄豪志，闻有狼顾相。"
    }
  },
  "conflicts": [
    {
      "target_id": "e_longzhong",
      "field": "location",
      "claims": [
        {
          "claim": "襄阳隆中（今湖北襄阳）",
          "source": "《汉晋春秋》《水经注》"
        },
        {
          "claim": "南阳卧龙岗（今河南南阳）",
          "source": "《出师表》‘躬耕于南阳’（汉代南阳郡含邓县）"
        }
      ],
      "note": "汉末南阳郡治所与后世行政区划变迁导致的千古地名之争。"
    },
    {
      "target_id": "e_chibi",
      "field": "hero_role",
      "claims": [
        {
          "claim": "赤壁之战主要由周瑜指挥、黄盖献火攻计破曹",
          "source": "《三国志·吴书·周瑜传》"
        },
        {
          "claim": "《三国演义》大幅强化诸葛亮‘借东风’‘草船借箭’戏份",
          "source": "文学演绎 vs 正史记载"
        }
      ],
      "note": "正史与小说在人物功绩分配上的显著差异。"
    }
  ]
};
