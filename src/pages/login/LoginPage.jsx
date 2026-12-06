import React from "react";
import {
  Layout,
  Space,
  Card,
  Button,
  Checkbox,
  Form,
  Input,
  Flex,
  Alert,
} from "antd";
import { Lock, User } from "lucide-react";
import logo from "../../assets/MernSpaceAdminLogo.svg";
import { useMutation, useQuery } from "@tanstack/react-query";
import { login, logout, self } from "../../http/api.js";
import { useAuthStore } from "../../store.js";
import { usePermission } from "../../../hooks/usePermission.js";
const loginUser = async (credentials) => {
  const { data } = await login(credentials);
  return data;
};

const getSelf = async () => {
  const { data } = await self();
  return data;
};
const LoginPage = () => {
  const { setUser, logout: logoutFromStore } = useAuthStore();
  const { isAllowed } = usePermission();


  const { refetch } = useQuery({
    queryKey: ["self"],
    queryFn: getSelf,
    enabled: false, // warn: Don't run on mount, only after login
  });
  const { mutate: logoutMutate } = useMutation({
    mutationKey: ["logout"],
    mutationFn: logout,
    onSuccess: () => {
      logoutFromStore();
      return
    },
  });

  const { mutate, isPending, isError, error } = useMutation({
    mutationKey: ["login"],
    mutationFn: loginUser,
    onSuccess: async () => {
      const promiseData = await refetch();

      if (isAllowed(promiseData.data.role)) {
        logoutMutate();
        return
      }
      setUser(promiseData.data);
      console.log("Logged in user:", promiseData.data);
    },
  });

  return (
    <>
      <Layout
        style={{ height: "100vh", display: "grid", placeItems: "center" }}
      >
        <Space vertical align="center">
          <Layout.Content
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <img src={logo} alt="logo" />
          </Layout.Content>

          <Card
            title={
              <Space
                style={{
                  width: "100%",
                  fontSize: 16,
                  justifyContent: "center",
                }}
              >
                <Lock strokeWidth={2.15} className="w-4 h-4 inline-block" /> Sign in
              </Space>
            }
            variant="borderless"
            style={{ width: 300 }}
          >
            {/* form starts here */}

            <Form
              name="basic"
              style={{ maxWidth: 600 }}
              autoComplete="off"
              onFinish={(userData) => {
                mutate({
                  email: userData.username,
                  password: userData.password,
                });
                //console.log(userData)
              }}
            >
              {isError && (
                <Alert
                  style={{ marginBottom: 24 }}
                  title={error?.message}
                  type="error"
                />
              )}
              <Form.Item
                name="username"
                rules={[
                  { required: true, message: "Please enter your username!" },
                ]}
              >
                <Input
                  prefix={<User strokeWidth={2.15} className="w-4 h-4 text-neutral-400" />}
                  type={"text"}
                  placeholder="username"
                />
              </Form.Item>

              <Form.Item
                name="password"
                rules={[
                  { required: true, message: "Please enter your password!" },
                ]}
              >
                <Input.Password
                  prefix={<Lock strokeWidth={2.15} className="w-4 h-4 text-neutral-400" />}
                  type={"password"}
                  placeholder="password"
                />
              </Form.Item>

              <Flex justify="space-between">
                <Form.Item name="remember" valuePropName="checked" label={null}>
                  <Checkbox>Remember me</Checkbox>
                </Form.Item>
                <a href="#" id="login-form-forget-password">
                  Forget password
                </a>
              </Flex>

              <Form.Item label={null}>
                <Button
                  type="primary"
                  htmlType="submit"
                  style={{ width: "100%" }}
                  loading={isPending}
                  className="!h-9 !rounded-lg !font-medium !border-[#DC4A2E] !bg-gradient-to-b !from-[#FF755A] !to-[#F65F42] !text-white !shadow-[inset_0_1px_0_rgba(255,255,255,0.38),inset_0_-1.5px_1px_rgba(0,0,0,0.16),0_2px_6px_-1px_rgba(246,95,66,0.32)] hover:!from-[#FF8168] hover:!to-[#EA5437] active:scale-[0.96] transition-[transform,filter] duration-150 ease-[var(--ease-out)]"
                >
                  login
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Space>
      </Layout>
    </>
  );
};

export default LoginPage;
