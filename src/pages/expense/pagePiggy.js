import PiggyBank from "../../components/PiggyBank/PiggyBank";
import { EditOutlined, DeleteOutlined, CheckOutlined } from '@ant-design/icons';
import { Card } from 'antd';

const PagePiggy = () => {
    return (
        <>

            <Card
                style={{ width: 300 }}
                cover={
                    <PiggyBank />
                }
                actions={[
                    <EditOutlined key="edit" />,
                    <CheckOutlined key="check" />,
                    <DeleteOutlined key="delete" />,
                ]}
            >
            </Card>
            <PiggyBank />
        </>
    )
}

export default PagePiggy;