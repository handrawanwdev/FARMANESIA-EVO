import React, { useState, useEffect } from 'react';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "../ui/card";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Loader2, AlertCircle, CheckCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";

type CoverageData = {
  name: string;
  statements: number;
  branches: number;
  functions: number;
  lines: number;
  uncoveredLines?: number[];
};

type TestResult = {
  name: string;
  passed: boolean;
  failures: number;
  duration: number;
  suitesCount: number;
  testsCount: number;
};

const thresholds = {
  statements: 80,
  branches: 70,
  functions: 80,
  lines: 80
};

const ServiceTestCoverageDashboard: React.FC = () => {
  const [coverageData, setCoverageData] = useState<CoverageData[]>([]);
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/admin/test-coverage');
      
      if (!response.ok) {
        throw new Error(`API responded with status ${response.status}`);
      }
      
      const data = await response.json();
      
      setCoverageData(data.coverageData || []);
      setTestResults(data.testResults || []);
      setLastUpdated(data.metadata?.lastUpdated 
        ? new Date(data.metadata.lastUpdated).toLocaleString()
        : new Date().toLocaleString()
      );
      
      // Log if data came from files or defaults
      if (data.metadata) {
        console.log(`Coverage data from file: ${data.metadata.fromCoverageFile}`);
        console.log(`Test results from file: ${data.metadata.fromTestResultsFile}`);
      }
    } catch (err) {
      setError('Failed to fetch test coverage data');
      console.error('Error fetching test coverage:', err);
      
      // Fallback to default data in case of error
      const defaultCoverageData: CoverageData[] = [
        { name: 'BaseService', statements: 94, branches: 89, functions: 96, lines: 95 },
        { name: 'InventoryService', statements: 92, branches: 78, functions: 89, lines: 91 },
        { name: 'FinanceService', statements: 88, branches: 76, functions: 90, lines: 87 },
        { name: 'ClinicService', statements: 85, branches: 74, functions: 87, lines: 86 }
      ];

      const defaultTestResults: TestResult[] = [
        { name: 'BaseService', passed: true, failures: 0, duration: 0.89, suitesCount: 6, testsCount: 18 },
        { name: 'InventoryService', passed: true, failures: 0, duration: 1.23, suitesCount: 8, testsCount: 24 },
        { name: 'FinanceService', passed: true, failures: 0, duration: 1.05, suitesCount: 7, testsCount: 20 },
        { name: 'ClinicService', passed: true, failures: 0, duration: 1.11, suitesCount: 7, testsCount: 22 },
        { name: 'Integration Tests', passed: true, failures: 0, duration: 1.76, suitesCount: 3, testsCount: 6 }
      ];
      
      setCoverageData(defaultCoverageData);
      setTestResults(defaultTestResults);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // In a real app, you might want to refresh this data periodically
    const interval = setInterval(fetchData, 300000); // Refresh every 5 minutes
    return () => clearInterval(interval);
  }, []);

  const getCoverageStatusColor = (value: number, threshold: number) => {
    if (value >= threshold + 10) return 'bg-green-500';
    if (value >= threshold) return 'bg-green-300';
    if (value >= threshold - 10) return 'bg-yellow-400';
    return 'bg-red-500';
  };

  const getBarFillColor = (value: number, threshold: number) => {
    if (value >= threshold + 10) return '#22c55e'; // green
    if (value >= threshold) return '#86efac'; // light green
    if (value >= threshold - 10) return '#facc15'; // yellow
    return '#ef4444'; // red
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="mr-2 h-8 w-8 animate-spin" />
        <p className="text-lg">Loading test coverage data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive" className="mb-6">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Service Test Coverage</h2>
        <div className="flex items-center gap-4">
          <p className="text-sm text-muted-foreground">Last updated: {lastUpdated}</p>
          <Button onClick={fetchData} variant="outline" size="sm">
            Refresh Data
          </Button>
        </div>
      </div>

      <Tabs defaultValue="dashboard">
        <TabsList className="mb-4">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="coverage-details">Coverage Details</TabsTrigger>
          <TabsTrigger value="test-results">Test Results</TabsTrigger>
        </TabsList>
        
        <TabsContent value="dashboard">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Overall Line Coverage</CardTitle>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  className="h-4 w-4 text-muted-foreground"
                >
                  <path d="M16 18V6h6" />
                  <path d="M8 6v12H2" />
                  <path d="M12 2v20" />
                </svg>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {Math.round(coverageData.reduce((acc, curr) => acc + curr.lines, 0) / coverageData.length)}%
                </div>
                <p className="text-xs text-muted-foreground">
                  Target: {thresholds.lines}% or higher
                </p>
                <div className="mt-2 h-2 w-full rounded-full bg-gray-200">
                  <div
                    className={`h-2 rounded-full ${
                      Math.round(coverageData.reduce((acc, curr) => acc + curr.lines, 0) / coverageData.length) >= thresholds.lines
                        ? 'bg-green-500'
                        : 'bg-red-500'
                    }`}
                    style={{
                      width: `${Math.round(
                        (coverageData.reduce((acc, curr) => acc + curr.lines, 0) / coverageData.length / 100) * 100
                      )}%`,
                    }}
                  />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Function Coverage</CardTitle>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  className="h-4 w-4 text-muted-foreground"
                >
                  <path d="M12 3v18" />
                  <rect x="4" y="8" width="16" height="12" rx="2" />
                  <path d="M2 12h20" />
                </svg>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {Math.round(coverageData.reduce((acc, curr) => acc + curr.functions, 0) / coverageData.length)}%
                </div>
                <p className="text-xs text-muted-foreground">
                  Target: {thresholds.functions}% or higher
                </p>
                <div className="mt-2 h-2 w-full rounded-full bg-gray-200">
                  <div
                    className={`h-2 rounded-full ${
                      Math.round(coverageData.reduce((acc, curr) => acc + curr.functions, 0) / coverageData.length) >= thresholds.functions
                        ? 'bg-green-500'
                        : 'bg-red-500'
                    }`}
                    style={{
                      width: `${Math.round(
                        (coverageData.reduce((acc, curr) => acc + curr.functions, 0) / coverageData.length / 100) * 100
                      )}%`,
                    }}
                  />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Branch Coverage</CardTitle>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  className="h-4 w-4 text-muted-foreground"
                >
                  <path d="M18 16.98h-6l-6 5.02V16.98H3V4.97h18v12.01z" />
                </svg>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {Math.round(coverageData.reduce((acc, curr) => acc + curr.branches, 0) / coverageData.length)}%
                </div>
                <p className="text-xs text-muted-foreground">
                  Target: {thresholds.branches}% or higher
                </p>
                <div className="mt-2 h-2 w-full rounded-full bg-gray-200">
                  <div
                    className={`h-2 rounded-full ${
                      Math.round(coverageData.reduce((acc, curr) => acc + curr.branches, 0) / coverageData.length) >= thresholds.branches
                        ? 'bg-green-500'
                        : 'bg-yellow-400'
                    }`}
                    style={{
                      width: `${Math.round(
                        (coverageData.reduce((acc, curr) => acc + curr.branches, 0) / coverageData.length / 100) * 100
                      )}%`,
                    }}
                  />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Test Status</CardTitle>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  className="h-4 w-4 text-muted-foreground"
                >
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                </svg>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <div className="text-2xl font-bold">
                    {testResults.every(r => r.passed) ? (
                      <span className="text-green-500">All Passing</span>
                    ) : (
                      <span className="text-red-500">
                        {testResults.filter(r => !r.passed).length} Failed
                      </span>
                    )}
                  </div>
                  {testResults.every(r => r.passed) ? (
                    <CheckCircle className="h-6 w-6 text-green-500" />
                  ) : (
                    <AlertCircle className="h-6 w-6 text-red-500" />
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {testResults.reduce((acc, curr) => acc + curr.testsCount, 0)} tests in {testResults.reduce((acc, curr) => acc + curr.suitesCount, 0)} test suites
                </p>
                <div className="mt-4 text-sm">
                  <span className="font-medium">Latest run:</span> {Math.round(testResults.reduce((acc, curr) => acc + curr.duration, 0) * 100) / 100}s
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Coverage by Service</CardTitle>
                <CardDescription>
                  Line coverage percentage for each standardized service
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={coverageData}
                      margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis domain={[0, 100]} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="lines" name="Line Coverage %" isAnimationActive={false}>
                        {coverageData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={getBarFillColor(entry.lines, thresholds.lines)} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Test Results Summary</CardTitle>
                <CardDescription>
                  Recent test runs and execution status
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Service</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                      <TableHead className="text-right">Tests</TableHead>
                      <TableHead className="text-right">Duration</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {testResults.map((result) => (
                      <TableRow key={result.name}>
                        <TableCell className="font-medium">{result.name}</TableCell>
                        <TableCell className="text-center">
                          {result.passed ? (
                            <Badge className="bg-green-500 hover:bg-green-600">Pass</Badge>
                          ) : (
                            <Badge variant="destructive">Fail ({result.failures})</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">{result.testsCount}</TableCell>
                        <TableCell className="text-right">{result.duration.toFixed(2)}s</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="coverage-details">
          <Card>
            <CardHeader>
              <CardTitle>Detailed Coverage Metrics</CardTitle>
              <CardDescription>
                Breakdown of code coverage metrics for all service components
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Service</TableHead>
                    <TableHead className="text-right">Statements</TableHead>
                    <TableHead className="text-right">Branches</TableHead>
                    <TableHead className="text-right">Functions</TableHead>
                    <TableHead className="text-right">Lines</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {coverageData.map((item) => (
                    <TableRow key={item.name}>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end">
                          <div className={`w-3 h-3 rounded-full mr-2 ${getCoverageStatusColor(item.statements, thresholds.statements)}`} />
                          {item.statements}%
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end">
                          <div className={`w-3 h-3 rounded-full mr-2 ${getCoverageStatusColor(item.branches, thresholds.branches)}`} />
                          {item.branches}%
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end">
                          <div className={`w-3 h-3 rounded-full mr-2 ${getCoverageStatusColor(item.functions, thresholds.functions)}`} />
                          {item.functions}%
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end">
                          <div className={`w-3 h-3 rounded-full mr-2 ${getCoverageStatusColor(item.lines, thresholds.lines)}`} />
                          {item.lines}%
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="font-bold">
                    <TableCell>Average</TableCell>
                    <TableCell className="text-right">
                      {Math.round(coverageData.reduce((acc, curr) => acc + curr.statements, 0) / coverageData.length)}%
                    </TableCell>
                    <TableCell className="text-right">
                      {Math.round(coverageData.reduce((acc, curr) => acc + curr.branches, 0) / coverageData.length)}%
                    </TableCell>
                    <TableCell className="text-right">
                      {Math.round(coverageData.reduce((acc, curr) => acc + curr.functions, 0) / coverageData.length)}%
                    </TableCell>
                    <TableCell className="text-right">
                      {Math.round(coverageData.reduce((acc, curr) => acc + curr.lines, 0) / coverageData.length)}%
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="test-results">
          <Card>
            <CardHeader>
              <CardTitle>Test Execution Results</CardTitle>
              <CardDescription>
                Detailed results from the most recent test run
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Service</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-center">Test Suites</TableHead>
                    <TableHead className="text-center">Tests</TableHead>
                    <TableHead className="text-center">Failures</TableHead>
                    <TableHead className="text-right">Duration</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {testResults.map((result) => (
                    <TableRow key={result.name}>
                      <TableCell className="font-medium">{result.name}</TableCell>
                      <TableCell>
                        {result.passed ? (
                          <div className="flex items-center">
                            <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                            <span className="text-green-500">Passed</span>
                          </div>
                        ) : (
                          <div className="flex items-center">
                            <AlertCircle className="h-4 w-4 text-red-500 mr-2" />
                            <span className="text-red-500">Failed</span>
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-center">{result.suitesCount}</TableCell>
                      <TableCell className="text-center">{result.testsCount}</TableCell>
                      <TableCell className="text-center">{result.failures}</TableCell>
                      <TableCell className="text-right">{result.duration.toFixed(2)}s</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
                <TableCaption>
                  Total: {testResults.reduce((acc, curr) => acc + curr.testsCount, 0)} tests in {testResults.reduce((acc, curr) => acc + curr.suitesCount, 0)} suites,{" "}
                  {testResults.reduce((acc, curr) => acc + curr.failures, 0)} failures, {Math.round(testResults.reduce((acc, curr) => acc + curr.duration, 0) * 100) / 100}s total duration
                </TableCaption>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ServiceTestCoverageDashboard;
