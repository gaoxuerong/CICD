// src/pages/Notifications/index.jsx
import React, { useState, useEffect } from 'react';
import { List, Card, Button, Space, Tag } from 'antd';
import { BellOutlined } from '@ant-design/icons';
import request from '@/utils/request';

export function NotificationList() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await request.get('/notifications');
      if (res && res.code === 0 && res.data) {
        let data = res.data;
        if (Array.isArray(data)) {
          setData(data);
        } else if (data.list && Array.isArray(data.list)) {
          setData(data.list);
        } else if (typeof data === 'object') {
          setData([data]);
        } else {
          setData([]);
        }
      } else {
        setData([]);
      }
    } catch (error) {
      console.error('获取通知列表失败', error);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const markAsRead = async (id) => {
    await request.put(`/notifications/${id}/read`);
    fetchData();
  };

  const markAllAsRead = async () => {
    await request.put('/notifications/read-all');
    fetchData();
  };

  return (
    <Card
      title={<><BellOutlined /> 我的通知</>}
      extra={<Button onClick={markAllAsRead}>全部已读</Button>}
    >
      <List
        loading={loading}
        dataSource={data}
        renderItem={(item) => (
          <List.Item
            actions={[
              <Button type="link" size="small" onClick={() => markAsRead(item.id)}>
                标记已读
              </Button>
            ]}
          >
            <List.Item.Meta
              title={item.title}
              description={item.content}
              style={{ opacity: item.isRead ? 0.6 : 1 }}
            />
            {item.isRead ? null : <Tag color="blue">新</Tag>}
          </List.Item>
        )}
      />
    </Card>
  );
}

export default NotificationList;
