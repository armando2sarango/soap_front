import React, { useState } from 'react';
import { Card, Input, Button, Space, Table, Alert, Typography } from 'antd';
import { SearchOutlined, ReloadOutlined } from '@ant-design/icons';
import { getFacturasByUsuario, getTodasFacturas } from '../../store/facturas/restCalls2'; 
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const FacturaTestPage = () => {
    const [idUsuario, setIdUsuario] = useState('47');
    const [facturas, setFacturas] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleFetchFacturas = async (fetchAll = false) => {
        setLoading(true);
        setError(null);
        setFacturas([]);

        try {
            let data;
            if (fetchAll) {
                data = await getTodasFacturas();
            } else {
                if (!idUsuario) {
                    setError("Debe ingresar un ID de Usuario.");
                    setLoading(false);
                    return;
                }
                data = await getFacturasByUsuario(idUsuario);
            }

            setFacturas(data);
            if (data.length === 0) {
                setError(fetchAll ? "No se encontraron facturas en el sistema." : `No se encontraron facturas para el ID de usuario ${idUsuario}.`);
            }

        } catch (err) {
            setError(err.message || "Error desconocido al llamar al servicio.");
            console.error("Error completo:", err);
        } finally {
            setLoading(false);
        }
    };

    const columns = [
        { title: 'ID Factura', dataIndex: 'IdFactura', key: 'id' },
        { title: 'ID Reserva', dataIndex: 'IdReserva', key: 'reserva' },
        { title: 'ID Usuario', dataIndex: 'IdUsuario', key: 'usuario' },
        { title: 'Monto', dataIndex: 'ValorTotal', key: 'total', render: t => <Text strong>${parseFloat(t).toFixed(2)}</Text> },
        { title: 'Fecha Emisión', dataIndex: 'FechaEmision', key: 'fecha', render: f => dayjs(f).format('DD/MM/YYYY HH:mm') },
        { title: 'PDF', dataIndex: 'UriFactura', key: 'uri', render: u => u ? <Button type="link" href={u} target="_blank">Ver PDF</Button> : 'N/A' },
    ];

    return (
        <div style={{ padding: 24, maxWidth: 1000, margin: 'auto' }}>
            <Title level={2}>🧾 Prueba de Web Service: Facturas</Title>
            
            <Card title="Buscar Facturas por Usuario">
                <Space>
                    <Input
                        placeholder="ID de Usuario"
                        type="number"
                        value={idUsuario}
                        onChange={(e) => setIdUsuario(e.target.value)}
                        style={{ width: 180 }}
                    />
                    <Button 
                        type="primary" 
                        icon={<SearchOutlined />} 
                        onClick={() => handleFetchFacturas(false)} 
                        loading={loading}
                    >
                        Buscar por ID ({idUsuario || '...'})
                    </Button>
                    <Button 
                        icon={<ReloadOutlined />} 
                        onClick={() => handleFetchFacturas(true)} 
                        loading={loading}
                    >
                        Listar Todas (Admin)
                    </Button>
                </Space>
            </Card>

            <Card title="Resultados" style={{ marginTop: 20 }}>
                {error && <Alert message="Error" description={error} type="error" showIcon style={{ marginBottom: 15 }} />}
                
                <Text type="secondary">Facturas encontradas: {facturas.length}</Text>
                
                <Table
                    dataSource={facturas}
                    columns={columns}
                    rowKey="IdFactura"
                    loading={loading}
                    pagination={{ pageSize: 5 }}
                    style={{ marginTop: 15 }}
                />
            </Card>
        </div>
    );
};

export default FacturaTestPage;